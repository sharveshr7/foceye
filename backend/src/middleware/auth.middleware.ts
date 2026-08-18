import { Request, Response, NextFunction } from "express";
import { getFirebaseAuth, isCloudFirebaseEnabled } from "../config/firebase";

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
      req.user = {
        uid: "usr_local_doc_101",
        email: "doctor@foceye.hospital",
        name: "Dr. Rachel Evans, MD",
      };
      return next();
    }
    return res.status(401).json({ detail: "Authentication credentials were not provided." });
  }

  const token = authHeader.split(" ")[1];

  if (!isCloudFirebaseEnabled()) {
    req.user = {
      uid: "usr_local_doc_101",
      email: "doctor@foceye.hospital",
      name: "Dr. Rachel Evans, MD",
    };
    return next();
  }

  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    req.user = { uid: "usr_local_doc_101", email: "doctor@foceye.hospital" };
    return next();
  }

  try {
    const decoded = await firebaseAuth.verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name || decoded.email,
    };
    next();
  } catch (error) {
    return res.status(401).json({ detail: "Invalid or expired Firebase authentication token." });
  }
};
