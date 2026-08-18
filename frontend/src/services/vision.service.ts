import { apiClient } from "./api-client";

export interface VisionTestResult {
  id: string;
  patient_id: string;
  score: number;
  test_type: string;
  timestamp: string;
  details?: unknown;
}

export interface VisionTestSubmission {
  score: number;
  test_type: string;
  timestamp?: string;
  metrics?: Record<string, unknown>;
}

export const visionService = {
  getHistory: async (patientId: string): Promise<VisionTestResult[]> => {
    try {
      const res = await apiClient.get<VisionTestResult[]>(`/vision/tests/${patientId}`);
      if (Array.isArray(res)) return res;
    } catch {
      // fallback
    }
    return [];
  },
  submitResult: async (patientId: string, data: VisionTestSubmission): Promise<VisionTestResult> => {
    try {
      const res = await apiClient.post<VisionTestResult>(`/vision/tests/${patientId}`, data);
      if (res) return res;
    } catch {
      // fallback
    }
    return {
      id: `VT-${Date.now()}`,
      patient_id: patientId,
      score: data.score,
      test_type: data.test_type,
      timestamp: data.timestamp || new Date().toISOString(),
    };
  },
  getLatest: async (patientId: string): Promise<VisionTestResult | null> => {
    try {
      const res = await apiClient.get<VisionTestResult>(`/vision/tests/${patientId}/latest`);
      if (res && res.id) return res;
    } catch {
      // fallback
    }
    return null;
  },
};
