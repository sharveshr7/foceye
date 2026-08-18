import { Router, Request, Response } from "express";
import { aiEngine } from "../config/ai";
import { getFirestore } from "../config/firebase";

export const aiRouter = Router();

// GET /api/v1/ai/insights - General insights
aiRouter.get("/insights", async (_req: Request, res: Response) => {
  const result = await aiEngine.generateClinicalInsight({
    patientName: "Active Clinic Patient",
    age: 28,
    eyeCondition: "Convergence Insufficiency",
    diagnosis: "Convergence Insufficiency with reading fatigue",
    visionScore: 88,
  });
  return res.json(result);
});

// GET /api/v1/patients/:patientId/ai-insights - Patient-specific Dr. Iris AI analysis
aiRouter.get("/patients/:patientId/ai-insights", async (req: Request, res: Response) => {
  try {
    const db = getFirestore();
    const patientDoc = await db.collection("patients").doc(req.params.patientId).get();
    const patient = patientDoc.exists ? patientDoc.data() : null;

    const result = await aiEngine.generateClinicalInsight({
      patientName: patient ? `${patient.first_name} ${patient.last_name}` : "Clinical Patient",
      age: patient?.age || 25,
      gender: patient?.gender,
      eyeCondition: patient?.eye_condition,
      diagnosis: patient?.diagnosis,
      visionScore: 86,
    });

    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ detail: err.message || "Failed to generate AI insights." });
  }
});

// POST /api/v1/ai/diagnose-and-prescribe - Core Clinical Flow (Gemini Model)
aiRouter.post("/diagnose-and-prescribe", async (req: Request, res: Response) => {
  try {
    const {
      patientId,
      patientName,
      age,
      calibrationPrecision,
      acuityScore,
      contrastScore,
      saccadeScore,
      fixationScore,
      convergenceScore,
      fixationBCEADeg2,
      pursuitGain,
      convergenceNpcCm,
      blinkRateBpm,
      incompleteBlinkPct,
      pupilDiameterMm,
      notes,
    } = req.body;

    const diagnosisResult = await aiEngine.diagnoseAndPrescribe({
      patientName: patientName || "Clinical Patient",
      age: Number(age) || 28,
      calibrationPrecision: Number(calibrationPrecision) || 95,
      acuityScore: Number(acuityScore) || 80,
      contrastScore: Number(contrastScore) || 85,
      saccadeScore: Number(saccadeScore) || 75,
      fixationScore: Number(fixationScore) || 82,
      convergenceScore: Number(convergenceScore) || 68,
      fixationBCEADeg2: fixationBCEADeg2 !== undefined ? Number(fixationBCEADeg2) : undefined,
      pursuitGain: pursuitGain !== undefined ? Number(pursuitGain) : undefined,
      convergenceNpcCm: convergenceNpcCm !== undefined ? Number(convergenceNpcCm) : undefined,
      blinkRateBpm: blinkRateBpm !== undefined ? Number(blinkRateBpm) : undefined,
      incompleteBlinkPct: incompleteBlinkPct !== undefined ? Number(incompleteBlinkPct) : undefined,
      pupilDiameterMm: pupilDiameterMm !== undefined ? Number(pupilDiameterMm) : undefined,
      notes,
    });

    // If patientId is provided, save diagnosis & prescription to Firestore
    if (patientId) {
      const db = getFirestore();
      await db.collection("patient_prescriptions").doc(patientId).set({
        patient_id: patientId,
        diagnosis: diagnosisResult,
        created_at: new Date().toISOString(),
        status: "Pending Doctor Review",
      });
    }

    return res.json(diagnosisResult);
  } catch (err: any) {
    return res.status(500).json({ detail: err.message || "Failed to run diagnosis." });
  }
});

// GET /api/v1/ai/recommendations - Therapy recommendations
aiRouter.get("/recommendations", async (_req: Request, res: Response) => {
  const result = await aiEngine.generateClinicalInsight({
    patientName: "Patient",
    age: 25,
  });
  return res.json(result.recommendations);
});
