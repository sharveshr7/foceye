import { apiClient } from './api-client';
import { db, collection, addDoc, getDocs, query, where } from "@/lib/firebase";
import { authService } from "./auth.service";

export interface TherapySessionData {
  id?: string;
  patientId?: string;
  hospitalId?: string;
  gameId: string;
  therapyId?: string;
  accuracy: number;
  blinks: number;
  duration: number;
  sessionDuration?: number;
  mode?: 'mobile' | 'device';
  timestamp?: string;
  sessionDate?: string;
  completionStatus?: string;
  performanceScore?: number;
  doctorNotes?: string;
}

const STORAGE_KEY = 'foceye_therapy_sessions';
const COLLECTION_NAME = "therapy_sessions";

export const therapyService = {
  saveSession: async (sessionData: TherapySessionData) => {
    const hospitalId = authService.getCurrentHospitalId();
    const payload = {
      ...sessionData,
      hospitalId,
      timestamp: sessionData.timestamp || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    // 1. Sync to backend API
    try {
      await apiClient.post('/therapy/sessions', payload);
    } catch (apiErr) {
      console.warn("Backend therapy session sync notice:", apiErr);
    }

    // 2. Save to Cloud Firestore
    try {
      const colRef = collection(db, COLLECTION_NAME);
      await addDoc(colRef, payload);
    } catch (err) {
      console.warn("Firestore therapy session save notice:", err);
    }

    // 3. Local cache fallback
    try {
      const existingRaw = localStorage.getItem(STORAGE_KEY);
      const list = existingRaw ? JSON.parse(existingRaw) : [];
      list.unshift({ ...payload, id: `SES-${Date.now()}` });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
    } catch {
      // ignore
    }

    return { success: true };
  },

  getHistory: async (patientId?: string): Promise<TherapySessionData[]> => {
    // 1. Try backend API first
    try {
      const res = await apiClient.get<TherapySessionData[]>('/therapy/sessions/history');
      if (Array.isArray(res) && res.length > 0) return res;
    } catch {}

    // 2. Query Firestore
    const hospitalId = authService.getCurrentHospitalId();
    try {
      const colRef = collection(db, COLLECTION_NAME);
      let q;
      if (patientId) {
        q = query(colRef, where("hospitalId", "==", hospitalId), where("patientId", "==", patientId));
      } else {
        q = query(colRef, where("hospitalId", "==", hospitalId));
      }
      const snapshot = await getDocs(q);
      const items: TherapySessionData[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          ...data,
        } as TherapySessionData);
      });

      if (items.length > 0) return items;
    } catch (err) {
      console.warn("Firestore session fetch error:", err);
    }

    // 3. Local storage fallback
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}

    return [];
  },

  getRecommendations: async () => {
    try {
      return await apiClient.get('/ai/recommendations');
    } catch {
      return { recommended_category: "Eye Movement Disorders" };
    }
  },

  getRecommendedExercises: async () => {
    try {
      return await apiClient.get('/therapy/recommended');
    } catch {
      return [];
    }
  }
};
