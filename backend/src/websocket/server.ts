<<<<<<< HEAD
import { Server as HttpServer, IncomingMessage } from "http";
import { Duplex } from "stream";
import { WebSocketServer, WebSocket } from "ws";
import { config } from "../config/env";
import { getFirebaseAuth, isCloudFirebaseEnabled } from "../config/firebase";

interface ClientMeta {
  type: "browser" | "raspberry_pi";
  sessionId: string;
  deviceId: string;
  userId?: string;
  isAlive: boolean;
}

/**
 * Binary Telemetry Frame Specification (32-byte Float32Array):
 * [0] - Magic Protocol Header ID (101.0 = GAZE_TELEMETRY_FRAME)
 * [1] - Gaze X Coordinate (0.0 - 1.0 normalized)
 * [2] - Gaze Y Coordinate (0.0 - 1.0 normalized)
 * [3] - Left Pupil Diameter (mm)
 * [4] - Right Pupil Diameter (mm)
 * [5] - Tracking Confidence Score (0.0 - 1.0)
 * [6] - Hardware Battery Level (%)
 * [7] - Camera Frame Rate (FPS)
 */
export const TELEMETRY_MAGIC_HEADER = 101.0;
export const TELEMETRY_FLOAT_COUNT = 8;
export const TELEMETRY_BYTE_LENGTH = TELEMETRY_FLOAT_COUNT * 4; // 32 bytes

/**
 * In-Memory Room Manager for Real-Time Session Isolation.
 * Maps session IDs to active WebSocket client connections.
 */
class SessionRoomRegistry {
  private rooms = new Map<string, Set<WebSocket>>();

  join(sessionId: string, socket: WebSocket): void {
    if (!this.rooms.has(sessionId)) {
      this.rooms.set(sessionId, new Set());
    }
    this.rooms.get(sessionId)!.add(socket);
  }

  leave(sessionId: string, socket: WebSocket): void {
    const room = this.rooms.get(sessionId);
    if (room) {
      room.delete(socket);
      if (room.size === 0) {
        this.rooms.delete(sessionId);
      }
    }
  }

  /**
   * Broadcasts a payload (JSON string or compact Binary Buffer) to clients in a room.
   */
  broadcastToRoom(
    sessionId: string,
    payload: string | Buffer | Uint8Array,
    targetType?: "browser" | "raspberry_pi",
    clientsMap?: Map<WebSocket, ClientMeta>
  ): void {
    const room = this.rooms.get(sessionId);
    if (!room || room.size === 0) return;

    const isBinary = typeof payload !== "string";

    for (const client of room) {
      if (client.readyState === WebSocket.OPEN) {
        if (targetType && clientsMap) {
          const meta = clientsMap.get(client);
          if (meta?.type !== targetType) continue;
        }
        client.send(payload, { binary: isBinary });
      }
    }
  }
}

/**
 * Utility to write raw HTTP error response and terminate connection during upgrade handshake.
 */
function abortHandshake(socket: Duplex, statusCode: number, statusText: string) {
  const response = [
    `HTTP/1.1 ${statusCode} ${statusText}`,
    "Content-Type: text/plain; charset=utf-8",
    "Connection: close",
    "",
    `WebSocket Upgrade Error: ${statusText}`,
  ].join("\r\n");

  socket.write(response);
  socket.destroy();
}

/**
 * Encodes telemetry metrics into a compact 32-byte binary Buffer for high-frequency (60-120 FPS) transmission.
 */
export function encodeBinaryTelemetry(
  x: number,
  y: number,
  pupilLeft: number,
  pupilRight: number,
  confidence: number,
  battery: number,
  fps: number
): Buffer {
  const floats = new Float32Array(TELEMETRY_FLOAT_COUNT);
  floats[0] = TELEMETRY_MAGIC_HEADER;
  floats[1] = x;
  floats[2] = y;
  floats[3] = pupilLeft;
  floats[4] = pupilRight;
  floats[5] = confidence;
  floats[6] = battery;
  floats[7] = fps;
  return Buffer.from(floats.buffer);
}

export function setupWebSocket(server: HttpServer) {
  const wss = new WebSocketServer({ noServer: true });
  const clients = new Map<WebSocket, ClientMeta>();
  const roomRegistry = new SessionRoomRegistry();

  console.log("⚡ [WebSocket] Binary-Optimized High-Frequency Gateway online.");

  // Intercept HTTP upgrade events for authentication
  server.on("upgrade", async (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    try {
      const host = request.headers.host || "localhost";
      const url = new URL(request.url || "", `http://${host}`);

      if (url.pathname !== "/api/v1/ws/device") {
        return abortHandshake(socket, 404, "Not Found");
      }

      const clientType = url.searchParams.get("type");
      const secret = url.searchParams.get("secret") || request.headers["x-device-secret"];
      const token = url.searchParams.get("token") || request.headers["authorization"]?.replace(/^Bearer\s+/i, "");
      const sessionId = url.searchParams.get("sessionId") || "default_session";
      const deviceId = url.searchParams.get("deviceId") || "FOC-2026-X12";

      let authenticatedUserId: string | undefined;

      // Authenticate Hardware Devices
      if (clientType === "raspberry_pi") {
        const expectedSecret = config.device.authSecret;
        if (!secret || secret !== expectedSecret) {
          return abortHandshake(socket, 401, "Unauthorized: Invalid or Missing Device Secret");
        }
      }
      // Authenticate Clinician Web Browsers
      else if (clientType === "browser") {
        if (!token) {
          return abortHandshake(socket, 401, "Unauthorized: Bearer authentication token required");
        }

        const firebaseAuth = getFirebaseAuth();
        if (isCloudFirebaseEnabled() && firebaseAuth) {
          try {
            const decodedToken = await firebaseAuth.verifyIdToken(token as string);
            authenticatedUserId = decodedToken.uid;
          } catch {
            return abortHandshake(socket, 401, "Unauthorized: Invalid or Expired Firebase Token");
          }
        } else {
          authenticatedUserId = "usr_local_doc_101";
        }
      } else {
        return abortHandshake(socket, 400, "Bad Request: Parameter 'type' must be 'browser' or 'raspberry_pi'");
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        const meta: ClientMeta = {
          type: clientType as "browser" | "raspberry_pi",
          sessionId,
          deviceId: deviceId as string,
          userId: authenticatedUserId,
          isAlive: true,
        };
        clients.set(ws, meta);
        roomRegistry.join(sessionId, ws);
        wss.emit("connection", ws, request);
      });
    } catch (error) {
      console.error("💥 [WebSocket Handshake Error]", error);
      abortHandshake(socket, 500, "Internal Server Error");
    }
  });

  // Heartbeat to clean dead sockets
=======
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
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
  const heartbeatInterval = setInterval(() => {
    for (const [ws, meta] of clients.entries()) {
      if (!meta.isAlive) {
        ws.terminate();
<<<<<<< HEAD
        roomRegistry.leave(meta.sessionId, ws);
=======
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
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

<<<<<<< HEAD
  wss.on("connection", (ws: WebSocket) => {
    const meta = clients.get(ws);
    if (!meta) {
      ws.close(1008, "Policy Violation");
      return;
    }

    ws.on("pong", () => {
      const clientMeta = clients.get(ws);
      if (clientMeta) clientMeta.isAlive = true;
    });

    // Send connection acknowledgment (JSON control frame)
    ws.send(
      JSON.stringify({
        event: "connected",
        status: "authenticated",
        binaryFrameSupport: true,
        bytesPerFrame: TELEMETRY_BYTE_LENGTH,
        deviceId: meta.deviceId,
        clientType: meta.type,
        sessionId: meta.sessionId,
=======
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
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
        timestamp: new Date().toISOString(),
      })
    );

<<<<<<< HEAD
    // High-Performance Message Listener (Binary & JSON Multiplexing)
    ws.on("message", (rawMessage, isBinary) => {
      try {
        const senderMeta = clients.get(ws);
        if (senderMeta) senderMeta.isAlive = true;
        const currentSessionId = senderMeta?.sessionId || meta.sessionId;

        // 1. Direct Binary Frame Passthrough (from Raspberry Pi 5 hardware)
        if (isBinary && Buffer.isBuffer(rawMessage) && rawMessage.length === TELEMETRY_BYTE_LENGTH) {
          // Zero JSON parsing overhead: Forward raw 32-byte frame directly to browser subscribers in room
          roomRegistry.broadcastToRoom(currentSessionId, rawMessage, "browser", clients);
          return;
        }

        // 2. JSON Control / Fallback Telemetry Parsing
        const payload = JSON.parse(rawMessage.toString());

        // If Pi sends legacy JSON telemetry, compress to 32-byte binary frame before broadcasting
        if (senderMeta?.type === "raspberry_pi" || payload.event === "gaze_telemetry") {
          const binaryBuffer = encodeBinaryTelemetry(
            payload.x ?? 0.5,
            payload.y ?? 0.5,
            payload.pupilLeft ?? 3.8,
            payload.pupilRight ?? 3.8,
            payload.confidence ?? 0.98,
            payload.battery ?? 88.0,
            payload.fps ?? 60.0
          );

          roomRegistry.broadcastToRoom(currentSessionId, binaryBuffer, "browser", clients);
          return;
        }

        // Route Control Commands from Browser -> Raspberry Pi in matching room
=======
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
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
        if (senderMeta?.type === "browser" && payload.command) {
          const commandPayload = JSON.stringify({
            event: "command",
            command: payload.command,
            params: payload.params || {},
<<<<<<< HEAD
            sessionId: currentSessionId,
            timestamp: new Date().toISOString(),
          });

          roomRegistry.broadcastToRoom(currentSessionId, commandPayload, "raspberry_pi", clients);
        }
      } catch (err) {
        console.warn("⚠️ [WebSocket Error] Malformed payload received:", err);
=======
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
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      }
    });

    ws.on("close", () => {
<<<<<<< HEAD
      const clientMeta = clients.get(ws);
      if (clientMeta) {
        roomRegistry.leave(clientMeta.sessionId, ws);
      }
=======
      const meta = clients.get(ws);
      console.log(`❌ WebSocket disconnected: ${meta?.type || "client"}`);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      clients.delete(ws);
    });

    ws.on("error", (err) => {
<<<<<<< HEAD
      console.warn("⚠️ [WebSocket Client Error]", err);
=======
      console.warn("⚠️ WebSocket client error:", err);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    });
  });

  return wss;
}
