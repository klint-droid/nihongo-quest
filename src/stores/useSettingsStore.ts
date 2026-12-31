import { create } from 'zustand';

interface SettingsState {
  soundEnabled: boolean;
  showRomaji: boolean;
  showFurigana: boolean;
  dailyRemindersEnabled: boolean;
  offlineAutoDownload: boolean;
  toggleSetting: (
    key:
      | 'soundEnabled'
      | 'showRomaji'
      | 'showFurigana'
      | 'dailyRemindersEnabled'
      | 'offlineAutoDownload',
  ) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  soundEnabled: true,
  showRomaji: true,
  showFurigana: true,
  dailyRemindersEnabled: true,
  offlineAutoDownload: false,

  toggleSetting: (key) =>
    set((state) => ({
      [key]: !state[key],
    })),
}));
