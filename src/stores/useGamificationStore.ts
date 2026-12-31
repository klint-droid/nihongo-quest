import { create } from 'zustand';

import { progressApi } from '@/services/api/progressApi';
import { MOCK_INITIAL_STATS } from '@/services/mock/mockData';
import { offlineRepository } from '@/services/storage/offlineRepository';
import { GamificationStats } from '@/types/gamification';

interface GamificationState extends GamificationStats {
  completedLessonIds: string[];
  dailyChallengeProgress: number;
  applyServerStats: (stats: GamificationStats) => void;
  fetchServerStats: () => Promise<void>;
  flushPendingSync: () => Promise<void>;
  awardXp: (amount: number) => void;
  markLessonCompleted: (lessonId: string, xpEarned: number) => void;
  submitLessonCompletion: (
    lessonId: string,
    accuracyPercent: number,
    xpEarned: number,
    isSignedIn: boolean,
  ) => Promise<void>;
  incrementDailyChallenge: () => void;
  setDailyXpTarget: (target: number) => void;
  resetLocalStats: () => void;
}

export const useGamificationStore = create<GamificationState>((set, get) => ({
  ...MOCK_INITIAL_STATS,
  completedLessonIds: [],
  dailyChallengeProgress: 0,

  applyServerStats: (stats) =>
    set({
      ...stats,
    }),

  fetchServerStats: async () => {
    try {
      const stats = await progressApi.getStats();
      set({ ...stats });
    } catch {
      // Keep current local snapshot if offline or not signed in
    }
  },

  flushPendingSync: async () => {
    try {
      const pending = await offlineRepository.getPendingSyncOperations();
      if (pending.length === 0) {
        return;
      }
      const mapped = pending.map((op) => ({
        id: op.id,
        type: op.type,
        payload: JSON.parse(op.payloadJson) as Record<string, unknown>,
      }));
      await progressApi.syncOperations(mapped);
      await offlineRepository.removeSyncOperations(pending.map((op) => op.id));
      await get().fetchServerStats();
    } catch {
      // Leave queued operations intact for the next retry when online
    }
  },

  awardXp: (amount) =>
    set((state) => ({
      totalXp: state.totalXp + amount,
      todayXp: state.todayXp + amount,
    })),

  markLessonCompleted: (lessonId, xpEarned) =>
    set((state) => {
      const alreadyDone = state.completedLessonIds.includes(lessonId);
      return {
        totalXp: state.totalXp + xpEarned,
        todayXp: state.todayXp + xpEarned,
        lessonsCompleted: alreadyDone ? state.lessonsCompleted : state.lessonsCompleted + 1,
        completedLessonIds: alreadyDone
          ? state.completedLessonIds
          : [...state.completedLessonIds, lessonId],
      };
    }),

  submitLessonCompletion: async (lessonId, accuracyPercent, xpEarned, isSignedIn) => {
    // Update UI immediately and persist offline progress in SQLite
    get().markLessonCompleted(lessonId, xpEarned);
    await offlineRepository.upsertLocalProgress({
      lessonId,
      status: 'completed',
      accuracy: accuracyPercent,
      xpEarned,
    });

    if (!isSignedIn) {
      await offlineRepository.enqueueSyncOperation('lesson_completed', {
        lessonId,
        accuracyPercent,
        xpEarned,
      });
      return;
    }

    try {
      const serverStats = await progressApi.completeLesson(lessonId, {
        accuracyPercent,
        xpEarned,
      });
      set({ ...serverStats });
    } catch {
      await offlineRepository.enqueueSyncOperation('lesson_completed', {
        lessonId,
        accuracyPercent,
        xpEarned,
      });
    }
  },

  incrementDailyChallenge: () =>
    set((state) => ({
      dailyChallengeProgress: Math.min(5, state.dailyChallengeProgress + 1),
    })),

  setDailyXpTarget: (target) => set({ dailyXpTarget: target }),

  resetLocalStats: () =>
    set({
      totalXp: 0,
      todayXp: 0,
      currentStreak: 0,
      bestStreak: 0,
      lessonsCompleted: 0,
      wordsLearned: 0,
      completedLessonIds: [],
      dailyChallengeProgress: 0,
    }),
}));
