import { Router, Request, Response } from "express";
import { getFirestore } from "../config/firebase";

export const therapyRouter = Router();

// POST /api/v1/therapy/sessions - Save completed therapy session & update patient progress
therapyRouter.post("/sessions", async (req: Request, res: Response) => {
  try {
    const db = getFirestore();
    const sessionId = req.body.id || `SES-${Date.now()}`;
    const sessionData = {
      ...req.body,
      id: sessionId,
      accuracy: Number(req.body.accuracy) || 85,
      blinks: Number(req.body.blinks) || 12,
      duration: Number(req.body.duration) || 300,
      mode: req.body.mode || "mobile",
      created_at: new Date().toISOString(),
    };

    await db.collection("therapy_sessions").doc(sessionId).set(sessionData);

    // If patientId is provided, update patient aggregate progress in Firestore
    if (req.body.patientId) {
      const patientRef = db.collection("patients").doc(req.body.patientId);
      const patientDoc = await patientRef.get();
      if (patientDoc.exists) {
        const pData = patientDoc.data() || {};
        const totalSessions = (pData.total_sessions_completed || 0) + 1;
        const totalMinutes = (pData.total_therapy_minutes || 0) + Math.round(sessionData.duration / 60);

        await patientRef.set(
          {
            total_sessions_completed: totalSessions,
            total_therapy_minutes: totalMinutes,
            last_session_date: new Date().toISOString(),
            latest_therapy_score: sessionData.accuracy,
            current_streak: (pData.current_streak || 0) + 1,
            updated_at: new Date().toISOString(),
          },
          { merge: true }
        );
      }
    }

    return res.status(201).json({
      success: true,
      session: sessionData,
    });
  } catch (err: any) {
    return res.status(500).json({ detail: err.message || "Failed to save therapy session." });
  }
});

// GET /api/v1/therapy/sessions/history - Get therapy sessions history
therapyRouter.get("/sessions/history", async (req: Request, res: Response) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection("therapy_sessions").get();
    const sessions = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return res.json(sessions);
  } catch (err: any) {
    return res.status(500).json({ detail: err.message || "Failed to fetch session history." });
  }
});

// GET /api/v1/therapy/recommended - Get recommended therapy exercises
therapyRouter.get("/recommended", (_req: Request, res: Response) => {
  return res.json([
    {
      id: "convergence-pushup",
      title: "Convergence Pushups",
      desc: "Strengthen binocular inward alignment and reduce near-point strain.",
      color: "teal",
    },
    {
      id: "target-tracking",
      title: "Smooth Pursuit Tracking",
      desc: "Improve pursuit velocity gain and reduce catch-up saccades.",
      color: "teal",
    },
    {
      id: "focus-hold",
      title: "Focus Stability",
      desc: "Strengthen ciliary muscles and reduce foveal BCEA dispersion.",
      color: "purple",
    },
    {
      id: "blink-master",
      title: "Blink Master 20-20-20",
      desc: "Restore palpebral tear film and relieve digital screen strain.",
      color: "blue",
    },
    {
      id: "reaction-speed",
      title: "Reaction Speed",
      desc: "Improve peripheral flash reaction time and eliminate saccadic latency.",
      color: "blue",
    },
  ]);
});
