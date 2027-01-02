import { getLocalDatabase } from '@/services/storage/database';

const PREFIX = 'cache:';

interface CacheEnvelope<T> {
  updatedAt: number;
  data: T;
}

/**
 * Reads a JSON-cached payload from SQLite (`app_preferences`).
 * Returns null on web, cache miss, or storage errors.
 */
export async function readContentCache<T>(key: string): Promise<CacheEnvelope<T> | null> {
  try {
    const db = await getLocalDatabase();
    if (!db) {
      return null;
    }
    const row = await db.getFirstAsync<{ value_json: string }>(
      'SELECT value_json FROM app_preferences WHERE key = ?',
      [`${PREFIX}${key}`],
    );
    if (!row) {
      return null;
    }
    const parsed = JSON.parse(row.value_json) as Partial<CacheEnvelope<T>>;
    if (typeof parsed.updatedAt === 'number' && 'data' in parsed && parsed.data !== undefined) {
      return { updatedAt: parsed.updatedAt, data: parsed.data as T };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Persists a JSON-serializable payload into SQLite (`app_preferences`).
 * Fails silently so caching never breaks UI rendering.
 */
export async function writeContentCache<T>(key: string, data: T): Promise<void> {
  try {
    const db = await getLocalDatabase();
    if (!db) {
      return;
    }
    const envelope: CacheEnvelope<T> = {
      updatedAt: Date.now(),
      data,
    };
    await db.runAsync(
      `INSERT INTO app_preferences (key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      [`${PREFIX}${key}`, JSON.stringify(envelope), new Date().toISOString()],
    );
  } catch {
    // Non-fatal: in-memory React Query cache still holds the data.
  }
}
