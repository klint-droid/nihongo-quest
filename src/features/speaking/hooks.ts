import { QueryClient, useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';
import { readContentCache, writeContentCache } from '@/services/storage/contentCache';
import { JlptLevel, SpeakingPrompt } from '@/types/learning';

const SPEAKING_STALE_MS = 30 * 60 * 1000; // 30 minutes
const SPEAKING_GC_MS = 24 * 60 * 60 * 1000; // 24 hours

function cacheKey(level?: JlptLevel): string {
  return `speaking:prompts:${level ?? 'all'}`;
}

async function fetchPromptsWithCache(level?: JlptLevel): Promise<SpeakingPrompt[]> {
  const key = cacheKey(level);
  try {
    const fresh = await contentApi.getSpeakingPrompts(level);
    void writeContentCache(key, fresh);
    return fresh;
  } catch (error) {
    const cached = await readContentCache<SpeakingPrompt[]>(key);
    if (cached) {
      return cached.data;
    }
    throw error;
  }
}

/**
 * Hydrates cached Speaking Studio prompts from SQLite into React Query
 * so the tab opens immediately with prompts visible while refreshing silently.
 */
export async function hydrateSpeakingCache(queryClient: QueryClient): Promise<void> {
  const keys: Array<JlptLevel | undefined> = [undefined, 'N5', 'N4', 'N3', 'N2', 'N1'];
  const entries = await Promise.all(
    keys.map((level) => readContentCache<SpeakingPrompt[]>(cacheKey(level))),
  );
  keys.forEach((level, idx) => {
    const entry = entries[idx];
    if (!entry) {
      return;
    }
    const queryKey = ['speaking', 'prompts', level ?? 'all'];
    if (queryClient.getQueryData(queryKey) === undefined) {
      queryClient.setQueryData(queryKey, entry.data, { updatedAt: entry.updatedAt });
    }
  });
}

export function useSpeakingPrompts(level?: JlptLevel) {
  return useQuery({
    queryKey: ['speaking', 'prompts', level ?? 'all'],
    queryFn: () => fetchPromptsWithCache(level),
    staleTime: SPEAKING_STALE_MS,
    gcTime: SPEAKING_GC_MS,
  });
}
