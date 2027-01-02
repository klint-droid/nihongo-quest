import { create } from 'zustand';

import { getLocalDatabase } from '@/services/storage/database';

const PREF_KEY = 'notifications_read_state';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface PersistedReadState {
  date: string;
  readIds: string[];
}

async function persistReadState(state: PersistedReadState): Promise<void> {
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
    // Non-fatal: keep read state in memory for the current session.
  }
}

export function buildTodayNotificationIds(params: {
  isGoalMet: boolean;
  hasActiveDailyChallenge: boolean;
}): string[] {
  const ids: string[] = [params.isGoalMet ? 'goal-met' : 'goal-pending'];
  if (params.hasActiveDailyChallenge) {
    ids.push('daily-challenge');
  }
  ids.push('speaking-nudge');
  return ids;
}

interface NotificationsState {
  date: string;
  readIds: string[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  markRead: (id: string) => void;
  markAllRead: (ids: string[]) => void;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  date: getTodayKey(),
  readIds: [],
  hydrated: false,

  hydrate: async () => {
    const today = getTodayKey();
    try {
      const db = await getLocalDatabase();
      if (!db) {
        set({ hydrated: true, date: today });
        return;
      }
      const row = await db.getFirstAsync<{ value_json: string }>(
        'SELECT value_json FROM app_preferences WHERE key = ?',
        [PREF_KEY],
      );
      if (row) {
        const parsed = JSON.parse(row.value_json) as Partial<PersistedReadState>;
        if (parsed.date === today && Array.isArray(parsed.readIds)) {
          set({
            date: today,
            readIds: parsed.readIds.filter((item): item is string => typeof item === 'string'),
            hydrated: true,
          });
          return;
        }
      }
    } catch {
      // Ignore malformed/unavailable storage and start fresh for today.
    }
    set({ date: today, readIds: [], hydrated: true });
  },

  markRead: (id) => {
    const today = getTodayKey();
    const current = get();
    const base = current.date === today ? current.readIds : [];
    if (base.includes(id)) {
      return;
    }
    const next = [...base, id];
    set({ date: today, readIds: next, hydrated: true });
    void persistReadState({ date: today, readIds: next });
  },

  markAllRead: (ids) => {
    const today = getTodayKey();
    const current = get();
    const base = current.date === today ? current.readIds : [];
    const next = Array.from(new Set([...base, ...ids]));
    set({ date: today, readIds: next, hydrated: true });
    void persistReadState({ date: today, readIds: next });
  },
}));
