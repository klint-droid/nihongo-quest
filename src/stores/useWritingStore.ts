import { create } from 'zustand';

import { getLocalDatabase } from '@/services/storage/database';

const PREF_KEY = 'writing_progress_state';

interface PersistedWritingState {
  selectedKanaId: string | null;
  showGuide: boolean;
  completedKanaIds: string[];
}

async function persistWritingState(state: PersistedWritingState): Promise<void> {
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
    // Non-fatal: keep progress in memory for this session.
  }
}

interface WritingStoreState extends PersistedWritingState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setSelectedKanaId: (kanaId: string) => void;
  setShowGuide: (showGuide: boolean) => void;
  markCompleted: (kanaId: string) => void;
}

export const useWritingStore = create<WritingStoreState>((set, get) => ({
  selectedKanaId: null,
  showGuide: true,
  completedKanaIds: [],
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
        const parsed = JSON.parse(row.value_json) as Partial<PersistedWritingState>;
        set({
          selectedKanaId:
            typeof parsed.selectedKanaId === 'string' ? parsed.selectedKanaId : null,
          showGuide: typeof parsed.showGuide === 'boolean' ? parsed.showGuide : true,
          completedKanaIds: Array.isArray(parsed.completedKanaIds)
            ? parsed.completedKanaIds.filter((item): item is string => typeof item === 'string')
            : [],
          hydrated: true,
        });
        return;
      }
    } catch {
      // Ignore malformed/unavailable storage and start fresh.
    }
    set({ hydrated: true });
  },

  setSelectedKanaId: (kanaId) => {
    const state = get();
    set({ selectedKanaId: kanaId });
    void persistWritingState({
      selectedKanaId: kanaId,
      showGuide: state.showGuide,
      completedKanaIds: state.completedKanaIds,
    });
  },

  setShowGuide: (showGuide) => {
    const state = get();
    set({ showGuide });
    void persistWritingState({
      selectedKanaId: state.selectedKanaId,
      showGuide,
      completedKanaIds: state.completedKanaIds,
    });
  },

  markCompleted: (kanaId) => {
    const state = get();
    if (state.completedKanaIds.includes(kanaId)) {
      return;
    }
    const nextCompleted = [...state.completedKanaIds, kanaId];
    set({ completedKanaIds: nextCompleted });
    void persistWritingState({
      selectedKanaId: state.selectedKanaId,
      showGuide: state.showGuide,
      completedKanaIds: nextCompleted,
    });
  },
}));
