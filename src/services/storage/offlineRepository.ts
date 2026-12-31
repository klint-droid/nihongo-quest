import { getLocalDatabase } from '@/services/storage/database';
import { PendingSyncOperation, SyncOperationType } from '@/types/api';
import { JapanesePhrase, LessonStatus, LessonSummary } from '@/types/learning';

export interface LocalLessonProgressRow {
  lesson_id: string;
  status: LessonStatus;
  best_accuracy: number;
  xp_earned: number;
  completed_at: string | null;
  synced: number;
}

/**
 * Offline data access repository wrapping Expo SQLite.
 * Keeps all SQL queries out of UI components and stores.
 */
export const offlineRepository = {
  async saveLessonForOffline(lesson: LessonSummary): Promise<void> {
    const db = await getLocalDatabase();
    if (!db) {
      return;
    }
    await db.runAsync(
      `INSERT OR REPLACE INTO downloaded_lessons (id, unit_id, title, payload_json, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [lesson.id, lesson.unitId, lesson.title, JSON.stringify(lesson), new Date().toISOString()],
    );
  },

  async getDownloadedLessons(): Promise<LessonSummary[]> {
    const db = await getLocalDatabase();
    if (!db) {
      return [];
    }
    const rows = await db.getAllAsync<{ payload_json: string }>(
      'SELECT payload_json FROM downloaded_lessons ORDER BY updated_at DESC',
    );
    return rows.map((row) => JSON.parse(row.payload_json) as LessonSummary);
  },

  async cacheVocabulary(phrases: JapanesePhrase[]): Promise<void> {
    const db = await getLocalDatabase();
    if (!db) {
      return;
    }
    for (const phrase of phrases) {
      await db.runAsync(
        `INSERT OR IGNORE INTO offline_vocabulary (id, japanese, romaji, english, category)
         VALUES (?, ?, ?, ?, ?)`,
        [phrase.id, phrase.japanese, phrase.romaji, phrase.english, phrase.category],
      );
    }
  },

  async upsertLocalProgress(params: {
    lessonId: string;
    status: LessonStatus;
    accuracy: number;
    xpEarned: number;
  }): Promise<void> {
    const db = await getLocalDatabase();
    if (!db) {
      return;
    }
    await db.runAsync(
      `INSERT INTO local_lesson_progress (lesson_id, status, best_accuracy, xp_earned, completed_at, synced)
       VALUES (?, ?, ?, ?, ?, 0)
       ON CONFLICT(lesson_id) DO UPDATE SET
         status = excluded.status,
         best_accuracy = MAX(best_accuracy, excluded.best_accuracy),
         xp_earned = MAX(xp_earned, excluded.xp_earned),
         completed_at = excluded.completed_at,
         synced = 0`,
      [
        params.lessonId,
        params.status,
        params.accuracy,
        params.xpEarned,
        params.status === 'completed' ? new Date().toISOString() : null,
      ],
    );
  },

  async getLocalProgressRows(): Promise<LocalLessonProgressRow[]> {
    const db = await getLocalDatabase();
    if (!db) {
      return [];
    }
    return db.getAllAsync<LocalLessonProgressRow>('SELECT * FROM local_lesson_progress');
  },

  async enqueueSyncOperation(type: SyncOperationType, payload: Record<string, unknown>): Promise<void> {
    const db = await getLocalDatabase();
    if (!db) {
      return;
    }
    const id = `${type}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    await db.runAsync(
      `INSERT INTO pending_sync_operations (id, type, payload_json, created_at, retry_count)
       VALUES (?, ?, ?, ?, 0)`,
      [id, type, JSON.stringify(payload), new Date().toISOString()],
    );
  },

  async getPendingSyncOperations(): Promise<PendingSyncOperation[]> {
    const db = await getLocalDatabase();
    if (!db) {
      return [];
    }
    const rows = await db.getAllAsync<{
      id: string;
      type: SyncOperationType;
      payload_json: string;
      created_at: string;
      retry_count: number;
    }>('SELECT * FROM pending_sync_operations ORDER BY created_at ASC');
    return rows.map((row) => ({
      id: row.id,
      type: row.type,
      payloadJson: row.payload_json,
      createdAt: row.created_at,
      retryCount: row.retry_count,
    }));
  },

  async removeSyncOperations(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    const db = await getLocalDatabase();
    if (!db) {
      return;
    }
    for (const id of ids) {
      await db.runAsync('DELETE FROM pending_sync_operations WHERE id = ?', [id]);
    }
  },
};
