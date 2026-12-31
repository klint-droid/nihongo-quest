import { useQuery } from '@tanstack/react-query';

import { progressApi } from '@/services/api/progressApi';
import { mockGamificationRepository } from '@/services/mock/mockRepositories';
import { useAuthStore } from '@/stores/useAuthStore';

export function useAchievements() {
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  return useQuery({
    queryKey: ['gamification', 'achievements', isSignedIn],
    queryFn: () =>
      isSignedIn ? progressApi.getAchievements() : mockGamificationRepository.getAchievements(),
  });
}

export function useDailyChallenge() {
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  return useQuery({
    queryKey: ['gamification', 'daily-challenge', isSignedIn],
    queryFn: () =>
      isSignedIn
        ? progressApi.getDailyChallenge()
        : mockGamificationRepository.getDailyChallenge(),
  });
}
