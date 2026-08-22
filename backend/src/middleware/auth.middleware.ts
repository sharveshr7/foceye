import { Request, Response, NextFunction } from "express";
import { getFirebaseAuth, isCloudFirebaseEnabled } from "../config/firebase";

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  name?: string;
  role?: string;
  hospitalId?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Express middleware to authenticate incoming requests via Firebase ID tokens.
 * Enforces strict verification in production while providing safe mock fallbacks for local dev.
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  const isProduction = process.env.NODE_ENV === "production";
  const cloudEnabled = isCloudFirebaseEnabled();

  // 1. Production Critical Safety Guard: Fail hard if authentication provider is uninitialized in production
  if (!cloudEnabled && isProduction) {
    console.error("🚨 [Auth Security Alert] Firebase Authentication provider is uninitialized in production environment.");
    return res.status(500).json({
      error: "Internal Configuration Error",
      detail: "Authentication provider is unavailable in production.",
    });
  }

  const authHeader = req.headers.authorization;

  // 2. Validate Presence of Bearer Header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // In local development mode without Firebase Cloud, permit the mock clinician session
    if (!isProduction && !cloudEnabled) {
      req.user = {
        uid: "usr_local_doc_101",
        email: "doctor@foceye.hospital",
        name: "Dr. Rachel Evans, MD",
        role: "clinician",
        hospitalId: "HOS-001",
      };
      return next();
    }

    return res.status(401).json({
      error: "Unauthorized",
      detail: "Authentication credentials were not provided or malformed. Use 'Bearer <token>'.",
    });
  }

  const token = authHeader.split(" ")[1]?.trim();
  if (!token) {
    return res.status(401).json({
      error: "Unauthorized",
      detail: "Bearer token payload is empty.",
    });
  }

  // 3. In Non-Production Dev Mode without Active Firebase Connection
  if (!cloudEnabled && !isProduction) {
    req.user = {
      uid: "usr_local_doc_101",
      email: "doctor@foceye.hospital",
      name: "Dr. Rachel Evans, MD",
      role: "clinician",
      hospitalId: "HOS-001",
    };
    return next();
  }

  // 4. Verify Firebase ID Token
  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    if (isProduction) {
      return res.status(500).json({
        error: "Internal Configuration Error",
        detail: "Authentication provider is unavailable in production.",
      });
    }

    req.user = {
      uid: "usr_local_doc_101",
      email: "doctor@foceye.hospital",
      name: "Dr. Rachel Evans, MD",
      role: "clinician",
      hospitalId: "HOS-001",
    };
    return next();
  }

  try {
    const decodedToken = await firebaseAuth.verifyIdToken(token);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: (decodedToken.name as string) || decodedToken.email,
      role: (decodedToken.role as string) || "clinician",
      hospitalId: (decodedToken.hospitalId as string) || "HOS-001",
    };
    return next();
  } catch (error: any) {
    console.warn("⚠️ [Auth Middleware] Token verification failed:", error.message || error);
    return res.status(401).json({
      error: "Unauthorized",
      detail: "Invalid or expired Firebase authentication token.",
    });
  }
};
