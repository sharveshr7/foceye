import { apiClient } from "./api-client";

export interface DashboardSummary {
  vision_score: number;
  vision_score_change_pct: number;
  daily_progress_minutes: number;
  daily_target_minutes: number;
  next_milestone_title: string;
  next_milestone_sessions_left: number;
}

export interface AnalyticsTrend {
  weekly_trends: { label: string; score: number; minutes: number }[];
  monthly_avg_accuracy: number;
  total_sessions_completed: number;
}

const defaultSummary: DashboardSummary = {
  vision_score: 86,
  vision_score_change_pct: 12.4,
  daily_progress_minutes: 25,
  daily_target_minutes: 30,
  next_milestone_title: "Binocular Alignment Level 2",
  next_milestone_sessions_left: 3,
};

const defaultTrends: AnalyticsTrend = {
  weekly_trends: [
    { label: "Mon", score: 82, minutes: 20 },
    { label: "Tue", score: 85, minutes: 25 },
    { label: "Wed", score: 84, minutes: 20 },
    { label: "Thu", score: 88, minutes: 30 },
    { label: "Fri", score: 91, minutes: 25 },
    { label: "Sat", score: 89, minutes: 15 },
    { label: "Sun", score: 92, minutes: 30 },
  ],
  monthly_avg_accuracy: 88.5,
  total_sessions_completed: 48,
};

export const analyticsService = {
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    try {
      const res = await apiClient.get<DashboardSummary>("/analytics/dashboard-summary");
      if (res && res.vision_score) return res;
    } catch {
      // Offline fallback
    }
    return defaultSummary;
  },
  getTrends: async (patientId?: string): Promise<AnalyticsTrend> => {
    try {
      const res = await apiClient.get<AnalyticsTrend>(patientId ? `/patients/${patientId}/analytics` : "/analytics/trends");
      if (res && res.weekly_trends) return res;
    } catch {
      // Offline fallback
    }
    return defaultTrends;
  },
};
