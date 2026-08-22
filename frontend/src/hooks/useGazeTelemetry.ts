import { useState, useEffect, useRef, useCallback } from "react";

export interface GazePoint {
  x: number;
  y: number;
  pupilLeft: number;
  pupilRight: number;
  confidence: number;
}

export interface DeviceMetrics {
  battery: number;
  fps: number;
}

export type ConnectionStatus = "CONNECTED" | "DISCONNECTED" | "RECONNECTING";

export const TELEMETRY_MAGIC_HEADER = 101.0;
export const TELEMETRY_BYTE_LENGTH = 32;

/**
 * High-Performance React Hook for Real-Time Binary Gaze Telemetry (60–120 FPS).
 * Decodes 32-byte Float32Array ArrayBuffers with automatic reconnection and status monitoring.
 */
export function useGazeTelemetry(sessionId = "default_session", wsUrl?: string) {
  const [gaze, setGaze] = useState<GazePoint>({
    x: 0.5,
    y: 0.5,
    pupilLeft: 3.8,
    pupilRight: 3.8,
    confidence: 1.0,
  });

  const [metrics, setMetrics] = useState<DeviceMetrics>({
    battery: 100,
    fps: 60,
  });

  const [status, setStatus] = useState<ConnectionStatus>("DISCONNECTED");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReconnectRef = useRef(true);

  const defaultWsUrl =
    import.meta.env.VITE_WS_URL ||
    "wss://foceye-backend-uk5t.onrender.com/api/v1/ws/device";

  const connect = useCallback(() => {
    if (socketRef.current && (socketRef.current.readyState === WebSocket.OPEN || socketRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      setStatus((prev) => (prev === "DISCONNECTED" ? "RECONNECTING" : prev));
      setErrorMessage(null);

      const token = localStorage.getItem("foceye_token") || "foceye_clinician_token";
      const baseWsUrl = wsUrl || defaultWsUrl;

      const fullUrl = `${baseWsUrl}?type=browser&token=${encodeURIComponent(token)}&sessionId=${encodeURIComponent(sessionId)}`;
      const ws = new WebSocket(fullUrl);
      socketRef.current = ws;

      // Configure socket to receive binary frames as ArrayBuffer
      ws.binaryType = "arraybuffer";

      ws.onopen = () => {
        setStatus("CONNECTED");
        setErrorMessage(null);
      };

      ws.onmessage = (event: MessageEvent) => {
        // 1. High-Speed Binary Frame Processing (32-byte Float32Array)
        if (event.data instanceof ArrayBuffer) {
          if (event.data.byteLength === TELEMETRY_BYTE_LENGTH) {
            const floats = new Float32Array(event.data);

            // Verify Magic Frame Header (101.0)
            if (floats[0] === TELEMETRY_MAGIC_HEADER) {
              setGaze({
                x: floats[1],
                y: floats[2],
                pupilLeft: floats[3],
                pupilRight: floats[4],
                confidence: floats[5],
              });

              setMetrics({
                battery: floats[6],
                fps: floats[7],
              });
            }
          }
          return;
        }

        // 2. Control Messages (JSON fallback)
        if (typeof event.data === "string") {
          try {
            const controlMsg = JSON.parse(event.data);
            if (controlMsg.event === "connected") {
              setStatus("CONNECTED");
            } else if (controlMsg.event === "telemetry" && controlMsg.gaze) {
              setGaze({
                x: controlMsg.gaze.x ?? 0.5,
                y: controlMsg.gaze.y ?? 0.5,
                pupilLeft: controlMsg.gaze.pupilDiameterLeft ?? 3.8,
                pupilRight: controlMsg.gaze.pupilDiameterRight ?? 3.8,
                confidence: controlMsg.gaze.confidence ?? 1.0,
              });
              if (controlMsg.deviceMetrics) {
                setMetrics({
                  battery: controlMsg.deviceMetrics.battery ?? 100,
                  fps: controlMsg.deviceMetrics.fps ?? 60,
                });
              }
            }
          } catch {
            // Ignore JSON parse errors
          }
        }
      };

      ws.onclose = () => {
        setStatus("DISCONNECTED");
        if (shouldReconnectRef.current) {
          setStatus("RECONNECTING");
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 3000);
        }
      };

      ws.onerror = () => {
        setErrorMessage("WebSocket connection error");
        setStatus("DISCONNECTED");
      };
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to open WebSocket connection");
      setStatus("DISCONNECTED");
    }
  }, [defaultWsUrl, sessionId, wsUrl]);

  const disconnect = useCallback(() => {
    shouldReconnectRef.current = false;
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
    setStatus("DISCONNECTED");
  }, []);

  const sendCommand = useCallback((command: string, params: Record<string, unknown> = {}) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ command, params }));
    }
  }, []);

  useEffect(() => {
    shouldReconnectRef.current = true;
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    gaze,
    metrics,
    status,
    isConnected: status === "CONNECTED",
    errorMessage,
    connect,
    disconnect,
    sendCommand,
  };
}
