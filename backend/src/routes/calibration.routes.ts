import { Router, Request, Response } from "express";
import { getFirestore } from "../config/firebase";

export const calibrationRouter = Router();

// GET /api/v1/calibration/status - Get current calibration status
calibrationRouter.get("/status", (_req: Request, res: Response) => {
  return res.json({
    status: "Ready",
    precision_score: 95,
    camera_status: "Camera calibrated and aligned",
    last_calibration_date: "2026-07-20",
  });
});

// POST /api/v1/calibration/start - Start calibration sequence
calibrationRouter.post("/start", (_req: Request, res: Response) => {
  return res.json({
    status: "In Progress",
    camera_status: "Camera tracking active",
  });
});

// POST /api/v1/calibration/submit-test - Submit calibration data
calibrationRouter.post("/submit-test", async (req: Request, res: Response) => {
  try {
    const db = getFirestore();
    const calId = `CAL-${Date.now()}`;
    const record = {
      id: calId,
      ...req.body,
      precision_score: req.body.score || 94,
      status: "Successful",
      created_at: new Date().toISOString(),
    };
    await db.collection("calibrations").doc(calId).set(record);
    return res.json(record);
  } catch (err: any) {
    return res.status(500).json({ detail: err.message || "Failed to submit calibration." });
  }
});
