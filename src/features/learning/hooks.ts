import { QueryClient, useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';
import { readContentCache, writeContentCache } from '@/services/storage/contentCache';
import { useAuthStore } from '@/stores/useAuthStore';
import { CourseSummary, JlptLevel, LessonSummary } from '@/types/learning';

export const CURRICULUM_STALE_MS = 30 * 60 * 1000; // 30 minutes
export const CURRICULUM_GC_MS = 24 * 60 * 60 * 1000; // 24 hours

export const learningQueryKeys = {
  courses: ['courses', 'overview'] as const,
  course: ['course', 'active'] as const,
  courseByLevel: (level: JlptLevel) => ['course', 'level', level] as const,
  recommendedLessons: ['lessons', 'recommended'] as const,
  lesson: (lessonId: string) => ['lesson', lessonId] as const,
};

function cacheKey(scope: string, userId: string): string {
  return `${scope}:${userId}`;
}

async function fetchWithCache<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  try {
    const fresh = await fetcher();
    void writeContentCache(key, fresh);
    return fresh;
  } catch (error) {
    const cached = await readContentCache<T>(key);
    if (cached) {
      return cached.data;
    }
    throw error;
  }
}

/**
 * Hydrates previously cached Learn & Home curriculum data from SQLite into
 * React Query so screens render instantly on reopen while refreshing silently
 * in the background when stale.
 */
export async function hydrateLearningCache(
  queryClient: QueryClient,
  userId: string,
): Promise<void> {
  const levels: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
  const [coursesEntry, activeEntry, recommendedEntry, ...levelEntries] = await Promise.all([
    readContentCache<CourseSummary[]>(cacheKey('courses', userId)),
    readContentCache<CourseSummary>(cacheKey('course:active', userId)),
    readContentCache<LessonSummary[]>(cacheKey('lessons:recommended', userId)),
    ...levels.map((level) => readContentCache<CourseSummary>(cacheKey(`course:${level}`, userId))),
  ]);

  const setIfEmpty = <T>(queryKey: readonly unknown[], entry: { updatedAt: number; data: T } | null) => {
    if (!entry) {
      return;
    }
    if (queryClient.getQueryData(queryKey) === undefined) {
      queryClient.setQueryData(queryKey, entry.data, { updatedAt: entry.updatedAt });
    }
  };

  setIfEmpty([...learningQueryKeys.courses, userId], coursesEntry);
  setIfEmpty([...learningQueryKeys.course, userId], activeEntry);
  setIfEmpty([...learningQueryKeys.recommendedLessons, userId], recommendedEntry);
  levels.forEach((level, idx) => {
    setIfEmpty([...learningQueryKeys.courseByLevel(level), userId], levelEntries[idx]);
  });
}

export async function prefetchCourseLevel(
  queryClient: QueryClient,
  userId: string,
  level: JlptLevel,
): Promise<void> {
  await queryClient.prefetchQuery({
    queryKey: [...learningQueryKeys.courseByLevel(level), userId],
    queryFn: () =>
      fetchWithCache(cacheKey(`course:${level}`, userId), () => contentApi.getCourseByLevel(level)),
    staleTime: CURRICULUM_STALE_MS,
    gcTime: CURRICULUM_GC_MS,
  });
}

export function useCourses() {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.courses, userId],
    queryFn: () => fetchWithCache(cacheKey('courses', userId), () => contentApi.getCourses()),
    staleTime: CURRICULUM_STALE_MS,
    gcTime: CURRICULUM_GC_MS,
  });
}

export function useActiveCourse(enabled = true) {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.course, userId],
    queryFn: () =>
      fetchWithCache(cacheKey('course:active', userId), () => contentApi.getActiveCourse()),
    staleTime: CURRICULUM_STALE_MS,
    gcTime: CURRICULUM_GC_MS,
    enabled,
  });
}

export function useCourseByLevel(level: JlptLevel) {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.courseByLevel(level), userId],
    queryFn: () =>
      fetchWithCache(cacheKey(`course:${level}`, userId), () => contentApi.getCourseByLevel(level)),
    staleTime: CURRICULUM_STALE_MS,
    gcTime: CURRICULUM_GC_MS,
    retry: 1,
  });
}

export function useRecommendedLessons() {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.recommendedLessons, userId],
    queryFn: () =>
      fetchWithCache(cacheKey('lessons:recommended', userId), () =>
        contentApi.getRecommendedLessons(),
      ),
    staleTime: CURRICULUM_STALE_MS,
    gcTime: CURRICULUM_GC_MS,
  });
}

export function useLessonDetail(lessonId: string | undefined) {
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  return useQuery({
    queryKey: [...learningQueryKeys.lesson(lessonId ?? 'unknown'), userId],
    queryFn: () =>
      fetchWithCache(cacheKey(`lesson:${lessonId ?? 'unknown'}`, userId), () =>
        contentApi.getLessonById(lessonId ?? ''),
      ),
    staleTime: CURRICULUM_STALE_MS,
    gcTime: CURRICULUM_GC_MS,
    enabled: Boolean(lessonId),
  });
}
