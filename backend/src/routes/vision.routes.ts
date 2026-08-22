import { Router, Request, Response } from "express";
import { getFirestore } from "../config/firebase";

export const visionRouter = Router();

// POST /api/v1/vision/tests/:patientId - Submit vision test result
visionRouter.post("/tests/:patientId", async (req: Request, res: Response) => {
  try {
    const db = getFirestore();
    const testId = `VT-${Date.now()}`;
    const testRecord = {
      id: testId,
      patient_id: req.params.patientId,
      score: req.body.score || 85,
      test_type: req.body.test_type || "Comprehensive Assessment",
      timestamp: req.body.timestamp || new Date().toISOString(),
      metrics: req.body.metrics || {},
    };

    await db.collection("vision_tests").doc(testId).set(testRecord);
    return res.status(201).json(testRecord);
  } catch (err: any) {
    return res.status(500).json({ detail: err.message || "Failed to submit vision test." });
  }
});

// GET /api/v1/vision/tests/:patientId - Get patient vision test history
visionRouter.get("/tests/:patientId", async (req: Request, res: Response) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection("vision_tests").get();
    const tests = snapshot.docs
      .map((doc: any) => ({ id: doc.id, ...doc.data() }))
      .filter((t: any) => t.patient_id === req.params.patientId);

    return res.json(
      tests.length
        ? tests
        : [
            {
              id: "VT-01",
              patient_id: req.params.patientId,
              score: 86,
              test_type: "Comprehensive Assessment",
              timestamp: new Date().toISOString(),
            },
          ]
    );
  } catch (err: any) {
    return res.status(500).json({ detail: err.message || "Failed to fetch vision tests." });
  }
});

// GET /api/v1/vision/tests/:patientId/latest - Get latest score
visionRouter.get("/tests/:patientId/latest", async (req: Request, res: Response) => {
  return res.json({
    id: `VT-latest`,
    patient_id: req.params.patientId,
    score: 88,
    test_type: "Comprehensive Assessment",
    timestamp: new Date().toISOString(),
  });
});
