export type AppEnvironment = 'development' | 'staging' | 'production';

export const APP_NAME = 'Nihongo Quest';
export const APP_TAGLINE = 'Learn Japanese, one playful step at a time';
export const DATA_MODE_NOTICE = 'Demo content • Local preview mode';

export const STORAGE_KEYS = {
  accessToken: 'nihongo_quest_access_token',
  refreshToken: 'nihongo_quest_refresh_token',
  dbName: 'nihongo_quest.db',
} as const;

export const API_DEFAULTS = {
  timeoutMs: 15000,
  baseUrls: {
    // Android emulator reaches host localhost via 10.0.2.2
    development: 'http://10.0.2.2:8080/api/v1',
    staging: 'https://staging-api.nihongoquest.example/api/v1',
    production: 'https://api.nihongoquest.example/api/v1',
  } as Record<AppEnvironment, string>,
} as const;

export const DAILY_GOAL_OPTIONS = [
  { minutes: 5, label: 'Casual', xpTarget: 20, description: '5 min / day' },
  { minutes: 10, label: 'Steady', xpTarget: 40, description: '10 min / day' },
  { minutes: 15, label: 'Focused', xpTarget: 60, description: '15 min / day' },
  { minutes: 20, label: 'Intense', xpTarget: 100, description: '20 min / day' },
] as const;

export const EXPERIENCE_LEVELS = [
  { id: 'complete_beginner', title: 'Complete Beginner', subtitle: 'Start from Hiragana & greetings' },
  { id: 'knows_kana', title: 'I Know Some Kana', subtitle: 'Jump straight into simple phrases' },
  { id: 'basic_sentences', title: 'Basic Traveler', subtitle: 'Build confidence with N5 grammar' },
] as const;
