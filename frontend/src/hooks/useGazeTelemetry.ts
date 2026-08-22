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

export const TELEMETRY_MAGIC_HEADER = 101.0;
export const TELEMETRY_BYTE_LENGTH = 32;

/**
 * High-Performance React Hook for Real-Time Binary Gaze Telemetry (60–120 FPS).
 * Decodes 32-byte Float32Array ArrayBuffers with zero JSON deserialization overhead.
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

  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("foceye_token") || "mock_token";
    const baseWsUrl =
      wsUrl ||
      import.meta.env.VITE_WS_URL ||
      `ws://${window.location.hostname}:5001/api/v1/ws/device`;

    const fullUrl = `${baseWsUrl}?type=browser&token=${encodeURIComponent(token)}&sessionId=${encodeURIComponent(sessionId)}`;
    const ws = new WebSocket(fullUrl);
    socketRef.current = ws;

    // Critical: Configure socket to receive binary frames as ArrayBuffer (not Blobs)
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
      setIsConnected(true);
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
            console.log("⚡ [Telemetry Gateway] Connected with binary frame support:", controlMsg);
          }
        } catch {
          // Ignore parse errors on ping/pong frames
        }
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (err) => {
      console.warn("⚠️ [Telemetry WebSocket Error]", err);
    };

    return () => {
      ws.close();
    };
  }, [sessionId, wsUrl]);

  /**
   * Send control commands to the hardware device in this session room
   */
  const sendCommand = useCallback((command: string, params: Record<string, unknown> = {}) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          command,
          params,
          timestamp: new Date().toISOString(),
        })
      );
    }
  }, []);

  return {
    gaze,
    metrics,
    isConnected,
    sendCommand,
  };
}
