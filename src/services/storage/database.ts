import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

import { STORAGE_KEYS } from '@/constants/config';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase | null> | null = null;

async function createSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS downloaded_lessons (
      id TEXT PRIMARY KEY NOT NULL,
      unit_id TEXT NOT NULL,
      title TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS offline_vocabulary (
      id TEXT PRIMARY KEY NOT NULL,
      japanese TEXT NOT NULL,
      romaji TEXT NOT NULL,
      english TEXT NOT NULL,
      category TEXT NOT NULL,
      mastery_level INTEGER NOT NULL DEFAULT 0,
      last_reviewed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS local_lesson_progress (
      lesson_id TEXT PRIMARY KEY NOT NULL,
      status TEXT NOT NULL,
      best_accuracy INTEGER NOT NULL DEFAULT 0,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      synced INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pending_sync_operations (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      retry_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS app_preferences (
      key TEXT PRIMARY KEY NOT NULL,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

/**
 * Lazily opens and initializes the Expo SQLite database on native platforms.
 * Returns null on web so UI previews gracefully degrade without crashing.
 */
export async function getLocalDatabase(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  if (dbInstance) {
    return dbInstance;
  }
  if (!initPromise) {
    initPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(STORAGE_KEYS.dbName);
      await createSchema(db);
      dbInstance = db;
      return db;
    })();
  }
  return initPromise;
}
