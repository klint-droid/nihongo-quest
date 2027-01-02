import { create } from 'zustand';

import { VisualQuizPack } from '@/constants/visualQuizData';
import { getLocalDatabase } from '@/services/storage/database';

const PREF_KEY = 'visual_quiz_state';

interface PersistedQuizState {
  bestScores: Record<string, number>;
  totalQuizzesCompleted: number;
  voiceoverEnabled: boolean;
  timedEnabled: boolean;
}

async function persistQuizState(state: PersistedQuizState): Promise<void> {
  try {
    const db = await getLocalDatabase();
    if (!db) {
      return;
    }
    await db.runAsync(
      `INSERT INTO app_preferences (key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      [PREF_KEY, JSON.stringify(state), new Date().toISOString()],
    );
  } catch {
    // Non-fatal: keep state in memory.
  }
}

export function getQuizBestKey(pack: VisualQuizPack, timed: boolean): string {
  return `${pack}_${timed ? 'timed' : 'chill'}`;
}

interface QuizStoreState extends PersistedQuizState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setVoiceoverEnabled: (enabled: boolean) => void;
  setTimedEnabled: (enabled: boolean) => void;
  recordQuizResult: (pack: VisualQuizPack, timed: boolean, score: number) => boolean;
}

export const useQuizStore = create<QuizStoreState>((set, get) => ({
  bestScores: {},
  totalQuizzesCompleted: 0,
  voiceoverEnabled: true,
  timedEnabled: true,
  hydrated: false,

  hydrate: async () => {
    try {
      const db = await getLocalDatabase();
      if (!db) {
        set({ hydrated: true });
        return;
      }
      const row = await db.getFirstAsync<{ value_json: string }>(
        'SELECT value_json FROM app_preferences WHERE key = ?',
        [PREF_KEY],
      );
      if (row) {
        const parsed = JSON.parse(row.value_json) as Partial<PersistedQuizState>;
        const safeScores: Record<string, number> = {};
        if (parsed.bestScores && typeof parsed.bestScores === 'object') {
          for (const [k, v] of Object.entries(parsed.bestScores)) {
            if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
              safeScores[k] = Math.floor(v);
            }
          }
        }
        set({
          bestScores: safeScores,
          totalQuizzesCompleted:
            typeof parsed.totalQuizzesCompleted === 'number' &&
            Number.isFinite(parsed.totalQuizzesCompleted) &&
            parsed.totalQuizzesCompleted >= 0
              ? Math.floor(parsed.totalQuizzesCompleted)
              : 0,
          voiceoverEnabled:
            typeof parsed.voiceoverEnabled === 'boolean' ? parsed.voiceoverEnabled : true,
          timedEnabled: typeof parsed.timedEnabled === 'boolean' ? parsed.timedEnabled : true,
          hydrated: true,
        });
        return;
      }
    } catch {
      // Start with defaults if storage unavailable.
    }
    set({ hydrated: true });
  },

  setVoiceoverEnabled: (voiceoverEnabled) => {
    const state = get();
    set({ voiceoverEnabled });
    void persistQuizState({
      bestScores: state.bestScores,
      totalQuizzesCompleted: state.totalQuizzesCompleted,
      voiceoverEnabled,
      timedEnabled: state.timedEnabled,
    });
  },

  setTimedEnabled: (timedEnabled) => {
    const state = get();
    set({ timedEnabled });
    void persistQuizState({
      bestScores: state.bestScores,
      totalQuizzesCompleted: state.totalQuizzesCompleted,
      voiceoverEnabled: state.voiceoverEnabled,
      timedEnabled,
    });
  },

  recordQuizResult: (pack, timed, score) => {
    const state = get();
    const key = getQuizBestKey(pack, timed);
    const prevBest = state.bestScores[key] ?? -1;
    const isNewBest = score > prevBest;
    const nextScores = isNewBest ? { ...state.bestScores, [key]: score } : state.bestScores;
    const nextTotal = state.totalQuizzesCompleted + 1;
    set({
      bestScores: nextScores,
      totalQuizzesCompleted: nextTotal,
    });
    void persistQuizState({
      bestScores: nextScores,
      totalQuizzesCompleted: nextTotal,
      voiceoverEnabled: state.voiceoverEnabled,
      timedEnabled: state.timedEnabled,
    });
    return isNewBest;
  },
}));
