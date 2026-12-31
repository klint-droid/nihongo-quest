import { useAuthStore } from '@/stores/useAuthStore';
import { useGamificationStore } from '@/stores/useGamificationStore';

export function useProfileSummary() {
  const user = useAuthStore((state) => state.user);
  const totalXp = useGamificationStore((state) => state.totalXp);
  const currentStreak = useGamificationStore((state) => state.currentStreak);
  const bestStreak = useGamificationStore((state) => state.bestStreak);
  const lessonsCompleted = useGamificationStore((state) => state.lessonsCompleted);
  const wordsLearned = useGamificationStore((state) => state.wordsLearned);

  return {
    user,
    totalXp,
    currentStreak,
    bestStreak,
    lessonsCompleted,
    wordsLearned,
  };
}
