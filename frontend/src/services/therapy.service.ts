import { apiClient } from './api-client';

export interface TherapySessionData {
  id?: string;
  gameId: string;
  accuracy: number;
  blinks: number;
  duration: number;
  mode: 'mobile' | 'device';
  timestamp: string;
}

const STORAGE_KEY = 'foceye_therapy_sessions';

export const therapyService = {
  saveSession: async (sessionData: TherapySessionData) => {
    try {
      const existingRaw = localStorage.getItem(STORAGE_KEY);
      const list = existingRaw ? JSON.parse(existingRaw) : [];
      list.unshift({ ...sessionData, id: `SES-${Date.now()}` });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }

    try {
      return await apiClient.post('/therapy/sessions', sessionData);
    } catch {
      return { success: true, local: true };
    }
  },

  getHistory: async (): Promise<TherapySessionData[]> => {
    try {
      const res = await apiClient.get<TherapySessionData[]>('/therapy/sessions/history');
      if (Array.isArray(res) && res.length > 0) return res;
    } catch {
      // fallback
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }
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
