import { create } from 'zustand';

import { LessonResultSummary } from '@/types/gamification';

interface LearningState {
  activeLessonId: string | null;
  lastResult: LessonResultSummary | null;
  setActiveLessonId: (lessonId: string | null) => void;
  setLastResult: (result: LessonResultSummary | null) => void;
}

export const useLearningStore = create<LearningState>((set) => ({
  activeLessonId: 'lesson-102',
  lastResult: null,
  setActiveLessonId: (activeLessonId) => set({ activeLessonId }),
  setLastResult: (lastResult) => set({ lastResult }),
}));
