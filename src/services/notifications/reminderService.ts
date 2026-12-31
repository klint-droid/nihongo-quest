import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getLocalDatabase } from '@/services/storage/database';

export type WeekdayNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7; // Expo: 1 = Sunday .. 7 = Saturday

export interface ReminderPreferences {
  enabled: boolean;
  hour: number; // 0..23
  minute: number; // 0..59
  weekdays: WeekdayNumber[];
}

export const DEFAULT_REMINDER_PREFERENCES: ReminderPreferences = {
  enabled: false,
  hour: 19,
  minute: 0,
  weekdays: [2, 3, 4, 5, 6], // Mon–Fri
};

export const WEEKDAY_OPTIONS: ReadonlyArray<{ value: WeekdayNumber; short: string; label: string }> = [
  { value: 2, short: 'M', label: 'Monday' },
  { value: 3, short: 'T', label: 'Tuesday' },
  { value: 4, short: 'W', label: 'Wednesday' },
  { value: 5, short: 'T', label: 'Thursday' },
  { value: 6, short: 'F', label: 'Friday' },
  { value: 7, short: 'S', label: 'Saturday' },
  { value: 1, short: 'S', label: 'Sunday' },
];

const REMINDER_CHANNEL_ID = 'daily-study-reminders';
const PREF_KEY_REMINDERS = 'study_reminders';
const PREF_KEY_ONBOARDING = 'onboarding_completed';

// Configure foreground presentation behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface ReminderScheduleResult {
  success: boolean;
  permissionDenied?: boolean;
  scheduledCount: number;
  errorMessage?: string;
}

export function formatReminderTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const paddedMin = minute.toString().padStart(2, '0');
  return `${displayHour}:${paddedMin} ${period}`;
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: 'Daily Study Reminders',
    description: 'Gentle reminders to practice Japanese with Nihongo Quest',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 180, 120, 180],
    lightColor: '#58CC78',
  });
}

async function readPreference<T>(key: string): Promise<T | null> {
  const db = await getLocalDatabase();
  if (!db) {
    return null;
  }
  const row = await db.getFirstAsync<{ value_json: string }>(
    'SELECT value_json FROM app_preferences WHERE key = ?',
    [key],
  );
  if (!row) {
    return null;
  }
  try {
    return JSON.parse(row.value_json) as T;
  } catch {
    return null;
  }
}

async function writePreference<T>(key: string, value: T): Promise<void> {
  const db = await getLocalDatabase();
  if (!db) {
    return;
  }
  await db.runAsync(
    `INSERT OR REPLACE INTO app_preferences (key, value_json, updated_at)
     VALUES (?, ?, ?)`,
    [key, JSON.stringify(value), new Date().toISOString()],
  );
}

/**
 * Local reminder scheduling & persistence service backed by `expo-notifications`
 * and Expo SQLite `app_preferences`.
 */
export const reminderService = {
  async loadPreferences(): Promise<ReminderPreferences> {
    const saved = await readPreference<ReminderPreferences>(PREF_KEY_REMINDERS);
    return saved ?? DEFAULT_REMINDER_PREFERENCES;
  },

  async loadOnboardingCompleted(): Promise<boolean> {
    const saved = await readPreference<boolean>(PREF_KEY_ONBOARDING);
    return Boolean(saved);
  },

  async saveOnboardingCompleted(completed: boolean): Promise<void> {
    await writePreference(PREF_KEY_ONBOARDING, completed);
  },

  async cancelAllStudyReminders(): Promise<void> {
    if (Platform.OS === 'web') {
      return;
    }
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (item.content.data?.source === 'nihongo_quest_reminder') {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }
  },

  async requestPermissionIfNeeded(): Promise<boolean> {
    if (Platform.OS === 'web') {
      return false;
    }
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) {
      return true;
    }
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  },

  async applyReminders(preferences: ReminderPreferences): Promise<ReminderScheduleResult> {
    await writePreference(PREF_KEY_REMINDERS, preferences);

    if (Platform.OS === 'web') {
      return {
        success: true,
        scheduledCount: 0,
      };
    }

    await this.cancelAllStudyReminders();

    if (!preferences.enabled || preferences.weekdays.length === 0) {
      return {
        success: true,
        scheduledCount: 0,
      };
    }

    try {
      const granted = await this.requestPermissionIfNeeded();
      if (!granted) {
        const disabledPrefs: ReminderPreferences = { ...preferences, enabled: false };
        await writePreference(PREF_KEY_REMINDERS, disabledPrefs);
        return {
          success: false,
          permissionDenied: true,
          scheduledCount: 0,
          errorMessage: 'Notification permission was denied. You can enable it later in Android Settings.',
        };
      }

      await ensureAndroidChannel();

      let count = 0;
      for (const weekday of preferences.weekdays) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Time for Nihongo Quest! 🦊',
            body: 'Take 5 minutes to keep your Japanese streak alive.',
            sound: true,
            data: { source: 'nihongo_quest_reminder', weekday },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            channelId: Platform.OS === 'android' ? REMINDER_CHANNEL_ID : undefined,
            weekday,
            hour: preferences.hour,
            minute: preferences.minute,
          },
        });
        count += 1;
      }

      return {
        success: true,
        scheduledCount: count,
      };
    } catch {
      return {
        success: false,
        scheduledCount: 0,
        errorMessage: 'Could not schedule reminders on this device. Please try again.',
      };
    }
  },
};
