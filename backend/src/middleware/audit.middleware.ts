import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth.middleware";
import { logPhiAuditEvent, PhiAuditLogEntry } from "../utils/logger";

/**
 * Express Middleware for HIPAA-Compliant Protected Health Information (PHI) Access Logging.
 * Automatically records every read, mutation, and failed attempt on patient data.
 */
export const phiAuditMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  // Intercept the response finish event to capture the final HTTP status and latency
  res.on("finish", () => {
    try {
      const durationMs = Date.now() - startTime;
      const sanitizedRoute = (req.baseUrl + req.path).replace(/\/$/, "") || "/api/v1/patients";
      const method = req.method.toUpperCase();
      const statusCode = res.statusCode;

      // Classify Resource Type
      let resourceType: PhiAuditLogEntry["resourceType"] = "patient_demographics";
      if (sanitizedRoute.includes("vision-tests")) {
        resourceType = "vision_tests";
      } else if (sanitizedRoute.includes("therapy")) {
        resourceType = "therapy_sessions";
      } else if (sanitizedRoute.includes("calibrations")) {
        resourceType = "calibrations";
      } else if (sanitizedRoute.includes("prescriptions") || sanitizedRoute.includes("ai-insights")) {
        resourceType = "prescriptions";
      }

      // Classify Audit Event Type
      let eventType: PhiAuditLogEntry["eventType"] = "PHI_ACCESS";
      if (statusCode === 401 || statusCode === 403) {
        eventType = "UNAUTHORIZED_PHI_ATTEMPT";
      } else if (method === "POST") {
        eventType = "PHI_CREATE";
      } else if (method === "PUT" || method === "PATCH") {
        eventType = "PHI_UPDATE";
      } else if (method === "DELETE") {
        eventType = "PHI_ARCHIVE";
      }

      // Extract Patient ID if present in route params
      const patientId = req.params?.id || req.params?.patientId || undefined;

      // Extract client IP address safely
      const rawIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
      const ipAddress = Array.isArray(rawIp) ? rawIp[0] : rawIp.split(",")[0].trim();

      const auditEntry: PhiAuditLogEntry = {
        eventType,
        userId: req.user?.uid || "unauthenticated_session",
        userRole: req.user?.role || "unauthorized",
        hospitalId: req.user?.hospitalId || "unspecified",
        resourceType,
        patientId,
        httpMethod: method,
        route: sanitizedRoute,
        statusCode,
        ipAddress,
        userAgent: req.headers["user-agent"] || "unknown",
        durationMs,
      };

      logPhiAuditEvent(auditEntry);
    } catch (auditErr) {
      // Audit failure must never crash the primary request pipeline
      console.error("⚠️ [Audit Trail Warning] Failed to dispatch HIPAA audit log:", auditErr);
    }
  });

  next();
};
