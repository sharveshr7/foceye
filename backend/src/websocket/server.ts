import { Server as HttpServer } from "http";
import { WebSocketServer, WebSocket } from "ws";

interface ClientMeta {
  type: "browser" | "raspberry_pi";
  sessionId?: string;
  deviceId?: string;
  isAlive: boolean;
}

export function setupWebSocket(server: HttpServer) {
  const wss = new WebSocketServer({ server, path: "/api/v1/ws/device" });
  const clients = new Map<WebSocket, ClientMeta>();

  console.log("⚡ WebSocket Server mounted on /api/v1/ws/device");

  // 30-second Heartbeat to clean stale connections
  const heartbeatInterval = setInterval(() => {
    for (const [ws, meta] of clients.entries()) {
      if (!meta.isAlive) {
        ws.terminate();
        clients.delete(ws);
        continue;
      }
      meta.isAlive = false;
      ws.ping();
    }
  }, 30000);

  wss.on("close", () => {
    clearInterval(heartbeatInterval);
  });

  wss.on("connection", (ws: WebSocket, req) => {
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const clientType = (url.searchParams.get("type") as "browser" | "raspberry_pi") || "browser";
    const sessionId = url.searchParams.get("sessionId") || "default_session";
    const deviceId = url.searchParams.get("deviceId") || "FOC-2026-X12";

    clients.set(ws, { type: clientType, sessionId, deviceId, isAlive: true });

    ws.on("pong", () => {
      const meta = clients.get(ws);
      if (meta) meta.isAlive = true;
    });

    console.log(`🔌 WebSocket connected: ${clientType} (${deviceId}, session: ${sessionId})`);

    // Send connection acknowledgment
    ws.send(
      JSON.stringify({
        event: "connected",
        status: "ok",
        deviceId,
        clientType,
        timestamp: new Date().toISOString(),
      })
    );

    ws.on("message", (rawMessage) => {
      try {
        const payload = JSON.parse(rawMessage.toString());
        const senderMeta = clients.get(ws);
        if (senderMeta) senderMeta.isAlive = true;

        // If message is incoming telemetry from Raspberry Pi 5 -> broadcast to frontend clients
        if (senderMeta?.type === "raspberry_pi" || payload.event === "gaze_telemetry") {
          const telemetryMessage = JSON.stringify({
            event: "telemetry",
            deviceId: senderMeta?.deviceId || "FOC-2026-X12",
            gaze: {
              x: payload.x ?? 0.5,
              y: payload.y ?? 0.5,
              pupilDiameterLeft: payload.pupilLeft ?? 3.8,
              pupilDiameterRight: payload.pupilRight ?? 3.8,
              confidence: payload.confidence ?? 0.98,
            },
            deviceMetrics: {
              battery: payload.battery ?? 88,
              temperature: payload.temperature ?? 41.5,
              fps: payload.fps ?? 60,
            },
            timestamp: new Date().toISOString(),
          });

          // Forward to browser clients
          for (const [client, meta] of clients.entries()) {
            if (client.readyState === WebSocket.OPEN && meta.type === "browser") {
              client.send(telemetryMessage);
            }
          }
        }

        // If message is control command from browser -> forward to Raspberry Pi
        if (senderMeta?.type === "browser" && payload.command) {
          const commandPayload = JSON.stringify({
            event: "command",
            command: payload.command,
            params: payload.params || {},
            timestamp: new Date().toISOString(),
          });

          for (const [client, meta] of clients.entries()) {
            if (client.readyState === WebSocket.OPEN && meta.type === "raspberry_pi") {
              client.send(commandPayload);
            }
          }
        }
      } catch (err) {
        console.warn("⚠️ WebSocket message parsing error:", err);
      }
    });

    ws.on("close", () => {
      const meta = clients.get(ws);
      console.log(`❌ WebSocket disconnected: ${meta?.type || "client"}`);
      clients.delete(ws);
    });

    ws.on("error", (err) => {
      console.warn("⚠️ WebSocket client error:", err);
    });
  });

  return wss;
}
