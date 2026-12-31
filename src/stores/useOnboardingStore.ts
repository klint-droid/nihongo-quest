import { create } from 'zustand';

import {
  DEFAULT_REMINDER_PREFERENCES,
  ReminderPreferences,
  ReminderScheduleResult,
  reminderService,
} from '@/services/notifications/reminderService';

interface OnboardingState {
  hydrated: boolean;
  hasCompletedOnboarding: boolean;
  reminders: ReminderPreferences;
  hydrate: () => Promise<void>;
  markOnboardingComplete: () => Promise<void>;
  setRemindersDraft: (patch: Partial<ReminderPreferences>) => void;
  saveReminders: (next?: ReminderPreferences) => Promise<ReminderScheduleResult>;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  hydrated: false,
  hasCompletedOnboarding: false,
  reminders: DEFAULT_REMINDER_PREFERENCES,

  hydrate: async () => {
    const [completed, reminders] = await Promise.all([
      reminderService.loadOnboardingCompleted(),
      reminderService.loadPreferences(),
    ]);
    set({
      hydrated: true,
      hasCompletedOnboarding: completed,
      reminders,
    });
  },

  markOnboardingComplete: async () => {
    await reminderService.saveOnboardingCompleted(true);
    set({ hasCompletedOnboarding: true });
  },

  setRemindersDraft: (patch) =>
    set((state) => ({
      reminders: { ...state.reminders, ...patch },
    })),

  saveReminders: async (next) => {
    const target = next ?? get().reminders;
    const result = await reminderService.applyReminders(target);
    set({
      reminders: result.permissionDenied ? { ...target, enabled: false } : target,
    });
    return result;
  },
}));
