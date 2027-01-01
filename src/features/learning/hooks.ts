import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { JlptLevel } from '@/types/learning';

export const learningQueryKeys = {
  courses: ['courses', 'overview'] as const,
  course: ['course', 'active'] as const,
  courseByLevel: (level: JlptLevel) => ['course', 'level', level] as const,
  recommendedLessons: ['lessons', 'recommended'] as const,
  lesson: (lessonId: string) => ['lesson', lessonId] as const,
};

export function useCourses() {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.courses, userId],
    queryFn: () => contentApi.getCourses(),
  });
}

export function useActiveCourse() {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.course, userId],
    queryFn: () => contentApi.getActiveCourse(),
  });
}

export function useCourseByLevel(level: JlptLevel) {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.courseByLevel(level), userId],
    queryFn: () => contentApi.getCourseByLevel(level),
    retry: 1,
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
