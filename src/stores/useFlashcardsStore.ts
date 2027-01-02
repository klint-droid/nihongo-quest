import { create } from 'zustand';

import { getLocalDatabase } from '@/services/storage/database';
import { JlptLevel } from '@/types/learning';

export type FlashcardFilter = 'ALL' | JlptLevel;

const PREF_KEY = 'flashcards_progress_state';

interface PersistedFlashcardsState {
  selectedFilter: FlashcardFilter;
  indexByFilter: Record<string, number>;
  reviewedCount: number;
}

const VALID_FILTERS: ReadonlyArray<FlashcardFilter> = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

function isValidFilter(value: unknown): value is FlashcardFilter {
  return typeof value === 'string' && VALID_FILTERS.includes(value as FlashcardFilter);
}

async function persistFlashcardsState(state: PersistedFlashcardsState): Promise<void> {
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

interface FlashcardsStoreState extends PersistedFlashcardsState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setFilter: (filter: FlashcardFilter) => void;
  setIndexForFilter: (filter: FlashcardFilter, nextIndex: number) => void;
  incrementReviewed: () => void;
  resetDeckIndex: (filter: FlashcardFilter) => void;
}

export const useFlashcardsStore = create<FlashcardsStoreState>((set, get) => ({
  selectedFilter: 'ALL',
  indexByFilter: {},
  reviewedCount: 0,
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
        const parsed = JSON.parse(row.value_json) as Partial<PersistedFlashcardsState>;
        const safeFilter: FlashcardFilter = isValidFilter(parsed.selectedFilter)
          ? parsed.selectedFilter
          : 'ALL';
        const safeMap: Record<string, number> = {};
        if (parsed.indexByFilter && typeof parsed.indexByFilter === 'object') {
          for (const [k, v] of Object.entries(parsed.indexByFilter)) {
            if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
              safeMap[k] = Math.floor(v);
            }
          }
        }
        const safeReviewed =
          typeof parsed.reviewedCount === 'number' &&
          Number.isFinite(parsed.reviewedCount) &&
          parsed.reviewedCount >= 0
            ? Math.floor(parsed.reviewedCount)
            : 0;

        set({
          selectedFilter: safeFilter,
          indexByFilter: safeMap,
          reviewedCount: safeReviewed,
          hydrated: true,
        });
        return;
      }
    } catch {
      // Ignore malformed/unavailable storage and start with defaults.
    }
    set({ hydrated: true });
  },

  setFilter: (filter) => {
    const state = get();
    set({ selectedFilter: filter });
    void persistFlashcardsState({
      selectedFilter: filter,
      indexByFilter: state.indexByFilter,
      reviewedCount: state.reviewedCount,
    });
  },

  setIndexForFilter: (filter, nextIndex) => {
    const state = get();
    const safeIdx = Math.max(0, Math.floor(nextIndex));
    const nextMap = { ...state.indexByFilter, [filter]: safeIdx };
    set({ indexByFilter: nextMap });
    void persistFlashcardsState({
      selectedFilter: state.selectedFilter,
      indexByFilter: nextMap,
      reviewedCount: state.reviewedCount,
    });
  },

  incrementReviewed: () => {
    const state = get();
    const nextReviewed = state.reviewedCount + 1;
    set({ reviewedCount: nextReviewed });
    void persistFlashcardsState({
      selectedFilter: state.selectedFilter,
      indexByFilter: state.indexByFilter,
      reviewedCount: nextReviewed,
    });
  },

  resetDeckIndex: (filter) => {
    const state = get();
    const nextMap = { ...state.indexByFilter, [filter]: 0 };
    set({ indexByFilter: nextMap });
    void persistFlashcardsState({
      selectedFilter: state.selectedFilter,
      indexByFilter: nextMap,
      reviewedCount: state.reviewedCount,
    });
  },
}));
