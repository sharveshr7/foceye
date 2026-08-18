import { Router, Request, Response } from "express";
import { getFirebaseAuth, isCloudFirebaseEnabled } from "../config/firebase";

export const authRouter = Router();

// POST /api/v1/auth/signup
authRouter.post("/signup", async (req: Request, res: Response) => {
  const { email, password, full_name, hospital_name } = req.body;

  if (!email || !password) {
    return res.status(400).json({ detail: "Email and password are required." });
  }

  if (isCloudFirebaseEnabled()) {
    const auth = getFirebaseAuth();
    if (auth) {
      try {
        const userRecord = await auth.createUser({
          email,
          password,
          displayName: full_name,
        });
        const customToken = await auth.createCustomToken(userRecord.uid);
        return res.status(201).json({
          access_token: customToken,
          token_type: "bearer",
          expires_in: 86400,
          user: {
            id: userRecord.uid,
            email: userRecord.email,
            full_name: userRecord.displayName,
            hospital_name: hospital_name || "FOCEYE Vision Hospital",
          },
        });
      } catch (err: any) {
        return res.status(400).json({ detail: err.message || "Failed to create user." });
      }
    }
  }

  // Local dev mode fallback
  const token = `jwt_${Date.now()}`;
  return res.status(201).json({
    access_token: token,
    token_type: "bearer",
    expires_in: 86400,
    user: {
      id: "usr_local_101",
      email,
      full_name: full_name || "Dr. Rachel Evans",
      hospital_name: hospital_name || "FOCEYE Vision Hospital",
    },
  });
});

// POST /api/v1/auth/login
authRouter.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ detail: "Email and password are required." });
  }

  // Generate session token
  const token = `jwt_session_${Date.now()}`;
  return res.json({
    access_token: token,
    token_type: "bearer",
    expires_in: 86400,
    user: {
      id: "usr_101",
      email,
      full_name: "Dr. Rachel Evans, MD",
      hospital_name: "FOCEYE Vision Hospital",
    },
  });
});

// GET /api/v1/auth/me
authRouter.get("/me", async (req: Request, res: Response) => {
  return res.json({
    id: "usr_101",
    email: "doctor@foceye.hospital",
    full_name: "Dr. Rachel Evans, MD",
    hospital_name: "FOCEYE Vision Hospital",
    role: "Ophthalmologist",
  });
});

// POST /api/v1/auth/logout
authRouter.post("/logout", async (_req: Request, res: Response) => {
  return res.json({ success: true, message: "Logged out successfully." });
});
