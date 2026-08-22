import { Request, Response, NextFunction } from "express";
import { getFirebaseAuth, isCloudFirebaseEnabled } from "../config/firebase";

<<<<<<< HEAD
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
=======
export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    name?: string;
  };
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // In local dev mode without active token, allow fallback doctor session
    if (!isCloudFirebaseEnabled()) {
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      req.user = {
        uid: "usr_local_doc_101",
        email: "doctor@foceye.hospital",
        name: "Dr. Rachel Evans, MD",
<<<<<<< HEAD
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
=======
      };
      return next();
    }
    return res.status(401).json({ detail: "Authentication credentials were not provided." });
  }

  const token = authHeader.split(" ")[1];

  if (!isCloudFirebaseEnabled()) {
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    req.user = {
      uid: "usr_local_doc_101",
      email: "doctor@foceye.hospital",
      name: "Dr. Rachel Evans, MD",
<<<<<<< HEAD
      role: "clinician",
      hospitalId: "HOS-001",
=======
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    };
    return next();
  }

<<<<<<< HEAD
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
=======
  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    req.user = { uid: "usr_local_doc_101", email: "doctor@foceye.hospital" };
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    return next();
  }

  try {
<<<<<<< HEAD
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
=======
    const decoded = await firebaseAuth.verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name || decoded.email,
    };
    next();
  } catch (error) {
    return res.status(401).json({ detail: "Invalid or expired Firebase authentication token." });
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
  }
};
