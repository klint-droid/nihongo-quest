import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';
import { useAuthStore } from '@/stores/useAuthStore';

export const learningQueryKeys = {
  course: ['course', 'active'] as const,
  recommendedLessons: ['lessons', 'recommended'] as const,
  lesson: (lessonId: string) => ['lesson', lessonId] as const,
};

export function useActiveCourse() {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.course, userId],
    queryFn: () => contentApi.getActiveCourse(),
  });
}

export function useRecommendedLessons() {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.recommendedLessons, userId],
    queryFn: () => contentApi.getRecommendedLessons(),
  });
}

export function useLessonDetail(lessonId: string | undefined) {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.lesson(lessonId ?? 'unknown'), userId],
    queryFn: () => contentApi.getLessonById(lessonId ?? ''),
    enabled: Boolean(lessonId),
  });
}
