import { apiClient } from '@/services/api/client';
import {
  Achievement,
  DailyChallenge,
  GamificationStats,
  WeeklyActivityDay,
} from '@/types/gamification';

export interface CompleteLessonApiPayload {
  accuracyPercent: number;
  xpEarned: number;
}

export interface SyncOperationPayload {
  id: string;
  type: string;
  payload: Record<string, unknown>;
}

/**
 * Live Axios API repository for authenticated user progress,
 * XP/streaks, achievements, daily challenge, and offline sync.
 */
export const progressApi = {
  async getStats(): Promise<GamificationStats> {
    const { data } = await apiClient.get<GamificationStats>('/progress/stats');
    return data;
  },

  async getWeeklyActivity(): Promise<WeeklyActivityDay[]> {
    const { data } = await apiClient.get<WeeklyActivityDay[]>('/progress/weekly');
    return data;
  },

  async completeLesson(
    lessonId: string,
    payload: CompleteLessonApiPayload,
  ): Promise<GamificationStats> {
    const { data } = await apiClient.post<GamificationStats>(
      `/lessons/${encodeURIComponent(lessonId)}/complete`,
      payload,
    );
    return data;
  },

  async getAchievements(): Promise<Achievement[]> {
    const { data } = await apiClient.get<Achievement[]>('/gamification/achievements');
    return data;
  },

  async getDailyChallenge(): Promise<DailyChallenge> {
    const { data } = await apiClient.get<DailyChallenge>('/gamification/daily-challenge');
    return data;
  },

  async syncOperations(operations: SyncOperationPayload[]): Promise<{ accepted: number }> {
    const { data } = await apiClient.post<{ accepted: number }>('/sync/operations', operations);
    return data;
  },

  async reviewVocabulary(phraseId: string): Promise<GamificationStats> {
    const { data } = await apiClient.post<GamificationStats>(
      `/vocabulary/${encodeURIComponent(phraseId)}/review`,
    );
    return data;
  },

  async completeWriting(kanaId: string, strokeCount: number): Promise<GamificationStats> {
    const { data } = await apiClient.post<GamificationStats>(
      `/writing/${encodeURIComponent(kanaId)}/complete`,
      { strokeCount },
    );
    return data;
  },
};
