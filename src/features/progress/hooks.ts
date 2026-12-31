import { useQuery } from '@tanstack/react-query';

import { progressApi } from '@/services/api/progressApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { useGamificationStore } from '@/stores/useGamificationStore';
import { WeeklyActivityDay } from '@/types/gamification';
import { clampProgress, formatPercent } from '@/utils/formatting';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Builds an accurate Monday–Sunday week array centered on the device's real local date.
 */
function buildLocalWeek(todayXp: number, serverByDate?: Map<string, number>): WeeklyActivityDay[] {
  const now = new Date();
  const todayIso = toLocalIsoDate(now);
  // Convert JS getDay() (0=Sun..6=Sat) to Monday-first index (0=Mon..6=Sun)
  const mondayOffset = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset);

  return WEEK_DAYS.map((dayLabel, index) => {
    const cursor = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
    const iso = toLocalIsoDate(cursor);
    const isToday = iso === todayIso;
    const serverXp = serverByDate?.get(iso) ?? 0;

    return {
      date: iso,
      day: dayLabel,
      xp: isToday ? Math.max(serverXp, todayXp) : serverXp,
      isToday,
    };
  });
}

export function useDailyGoalProgress() {
  const todayXp = useGamificationStore((state) => state.todayXp);
  const dailyXpTarget = useGamificationStore((state) => state.dailyXpTarget);
  const currentStreak = useGamificationStore((state) => state.currentStreak);
  const totalXp = useGamificationStore((state) => state.totalXp);

  const ratio = clampProgress(todayXp, dailyXpTarget);
  const percent = formatPercent(todayXp, dailyXpTarget);
  const remainingXp = Math.max(0, dailyXpTarget - todayXp);

  return {
    todayXp,
    dailyXpTarget,
    currentStreak,
    totalXp,
    ratio,
    percent,
    remainingXp,
    isGoalMet: todayXp >= dailyXpTarget,
  };
}

export function useWeeklyActivity(): WeeklyActivityDay[] {
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const todayXp = useGamificationStore((state) => state.todayXp);

  const { data } = useQuery({
    queryKey: ['progress', 'weekly', isSignedIn],
    queryFn: () => progressApi.getWeeklyActivity(),
    enabled: isSignedIn,
  });

  if (data && data.length === 7) {
    const serverMap = new Map<string, number>(data.map((entry) => [entry.date, entry.xp]));
    return buildLocalWeek(todayXp, serverMap);
  }

  return buildLocalWeek(todayXp);
}
