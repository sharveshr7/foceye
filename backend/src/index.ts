import express from "express";
import http from "http";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config/env";
import { errorHandler } from "./middleware/error.middleware";
import { setupWebSocket } from "./websocket/server";

import { authRouter } from "./routes/auth.routes";
import { patientRouter } from "./routes/patient.routes";
import { therapyRouter } from "./routes/therapy.routes";
import { visionRouter } from "./routes/vision.routes";
import { calibrationRouter } from "./routes/calibration.routes";
import { analyticsRouter } from "./routes/analytics.routes";
import { aiRouter } from "./routes/ai.routes";
import { deviceRouter } from "./routes/device.routes";

const app = express();
const server = http.createServer(app);

// Security & Utility Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Pi) or if origin is in whitelist
      if (!origin || config.corsOrigins.includes(origin) || origin.includes("localhost") || origin.includes("127.0.0.1")) {
        return callback(null, true);
      }
      callback(null, true); // Permissive in dev
    },
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Mount WebSocket Server on the same HTTP server
setupWebSocket(server);

// Health Checks (Root, /health, /api/v1/health)
const healthHandler = (_req: express.Request, res: express.Response) => {
  res.json({
    status: "healthy",
    service: "FOCEYE Vision Therapy Hospital Backend",
    runtime: "Node.js (TypeScript + Express)",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    firebaseProject: "foceye-2546c",
  });
};

app.get("/", healthHandler);
app.get("/health", healthHandler);
app.get("/api/v1/health", healthHandler);

// Mount API Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/patients", patientRouter);
app.use("/api/v1/therapy", therapyRouter);
app.use("/api/v1/vision", visionRouter);
app.use("/api/v1/calibration", calibrationRouter);
app.use("/api/v1/analytics", analyticsRouter);
app.use("/api/v1/ai", aiRouter);
app.use("/api/v1/devices", deviceRouter);

// Central Error Handler
app.use(errorHandler);

// Start Server
const PORT = config.port;
server.listen(PORT, () => {
  console.log(`
🚀 ========================================================
   FOCEYE Backend Server Online!
   HTTP REST API: http://localhost:${PORT}/api/v1
   WebSocket:     ws://localhost:${PORT}/api/v1/ws/device
   Health Check:  http://localhost:${PORT}/api/v1/health
========================================================
  `);
});

export default app;
