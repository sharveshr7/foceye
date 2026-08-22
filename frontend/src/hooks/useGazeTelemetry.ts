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

export type ConnectionStatus =
  | "DISCONNECTED"
  | "CONNECTING"
  | "CONNECTED"
  | "ERROR"
  | "RECONNECTING";

export const TELEMETRY_MAGIC_HEADER = 101.0;
export const TELEMETRY_BYTE_LENGTH = 32;

/**
 * Robust React Hook for Real-Time Binary Gaze Telemetry with guarded WebSocket lifecycle.
 * Manages connecting, connected, disconnected, reconnecting, and error states gracefully.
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
  const [statusMessage, setStatusMessage] = useState<string>("Disconnected");

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const isConnectingRef = useRef<boolean>(false);

  const defaultWsUrl =
    import.meta.env.VITE_WS_URL ||
    "wss://foceye-backend-uk5t.onrender.com/api/v1/ws/device";

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    clearReconnectTimer();

    // Prevent duplicate simultaneous connection attempts
    if (
      socketRef.current &&
      (socketRef.current.readyState === WebSocket.OPEN ||
        socketRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    if (isConnectingRef.current) return;
    isConnectingRef.current = true;

    try {
      if (isMountedRef.current) {
        setStatus("CONNECTING");
        setStatusMessage("Connecting to device telemetry gateway...");
        setErrorMessage(null);
      }

      const token = localStorage.getItem("foceye_token") || "foceye_clinician_token";
      const baseWsUrl = wsUrl || defaultWsUrl;
      const fullUrl = `${baseWsUrl}?type=browser&token=${encodeURIComponent(token)}&sessionId=${encodeURIComponent(sessionId)}`;

      const ws = new WebSocket(fullUrl);
      socketRef.current = ws;

      // Safe configuration
      try {
        ws.binaryType = "arraybuffer";
      } catch {
        // Fallback if binaryType setting fails
      }

      ws.onopen = () => {
        isConnectingRef.current = false;
        if (!isMountedRef.current) return;
        setStatus("CONNECTED");
        setStatusMessage("Connected to Telemetry Gateway");
        setErrorMessage(null);
      };

      ws.onmessage = (event: MessageEvent) => {
        if (!isMountedRef.current) return;

        // 1. Binary Frame Processing (32-byte Float32Array)
        if (event.data instanceof ArrayBuffer) {
          if (event.data.byteLength === TELEMETRY_BYTE_LENGTH) {
            const floats = new Float32Array(event.data);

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
              setStatusMessage("Telemetry Link Active");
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
            // Ignore non-critical JSON parse errors
          }
        }
      };

      ws.onclose = () => {
        isConnectingRef.current = false;
        if (!isMountedRef.current) return;

        setStatus("DISCONNECTED");
        setStatusMessage("Device disconnected — attempting to reconnect...");

        // Schedule reconnection if still mounted
        clearReconnectTimer();
        reconnectTimeoutRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            setStatus("RECONNECTING");
            connect();
          }
        }, 3000);
      };

      ws.onerror = () => {
        isConnectingRef.current = false;
        if (!isMountedRef.current) return;
        setStatus("ERROR");
        setErrorMessage("Unable to establish WebSocket connection.");
        setStatusMessage("Connection error — waiting for retry");
      };
    } catch (err: unknown) {
      isConnectingRef.current = false;
      if (isMountedRef.current) {
        setStatus("ERROR");
        setErrorMessage(err instanceof Error ? err.message : "Failed to initialize WebSocket.");
      }
    }
  }, [clearReconnectTimer, defaultWsUrl, sessionId, wsUrl]);

  const disconnect = useCallback(() => {
    clearReconnectTimer();
    isConnectingRef.current = false;

    if (socketRef.current) {
      try {
        if (
          socketRef.current.readyState === WebSocket.OPEN ||
          socketRef.current.readyState === WebSocket.CONNECTING
        ) {
          socketRef.current.close();
        }
      } catch {
        // Safe catch on close
      }
      socketRef.current = null;
    }

    if (isMountedRef.current) {
      setStatus("DISCONNECTED");
      setStatusMessage("Disconnected");
    }
  }, [clearReconnectTimer]);

  const sendCommand = useCallback((command: string, params: Record<string, unknown> = {}) => {
    if (!socketRef.current) return;

    try {
      if (socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ command, params }));
      }
    } catch (err) {
      console.warn("[useGazeTelemetry] Failed to send WebSocket command:", err);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    connect();

    return () => {
      isMountedRef.current = false;
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    gaze,
    metrics,
    status,
    statusMessage,
    isConnected: status === "CONNECTED",
    errorMessage,
    connect,
    disconnect,
    sendCommand,
  };
}
