import winston from "winston";

const { combine, timestamp, json, errors } = winston.format;

const isProduction = process.env.NODE_ENV === "production";

/**
 * Enterprise Structured JSON Logger for HIPAA / GDPR Audit Compliance.
 */
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  format: combine(
    timestamp({ format: () => new Date().toISOString() }),
    errors({ stack: true }),
    json()
  ),
  defaultMeta: {
    service: "foceye-hospital-backend",
    environment: process.env.NODE_ENV || "development",
  },
  transports: [
    new winston.transports.Console({
      silent: process.env.NODE_ENV === "test",
    }),
  ],
});

export interface PhiAuditLogEntry {
  eventType: "PHI_ACCESS" | "PHI_CREATE" | "PHI_UPDATE" | "PHI_ARCHIVE" | "UNAUTHORIZED_PHI_ATTEMPT";
  userId: string;
  userRole?: string;
  hospitalId?: string;
  resourceType: "patient_demographics" | "vision_tests" | "therapy_sessions" | "calibrations" | "prescriptions";
  patientId?: string;
  httpMethod: string;
  route: string;
  statusCode: number;
  ipAddress: string;
  userAgent?: string;
  durationMs: number;
}

/**
 * Dedicated HIPAA Audit Trail Logger.
 * Strict Sanitization: NEVER logs request body, patient names, credentials, or session tokens.
 */
export const logPhiAuditEvent = (auditData: PhiAuditLogEntry) => {
  logger.info("HIPAA_AUDIT_LOG", {
    audit_category: "PROTECTED_HEALTH_INFORMATION",
    ...auditData,
  });
};
