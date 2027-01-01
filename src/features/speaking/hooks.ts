import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';
import { JlptLevel } from '@/types/learning';

export function useSpeakingPrompts(level?: JlptLevel) {
  return useQuery({
    queryKey: ['speaking', 'prompts', level ?? 'all'],
    queryFn: () => contentApi.getSpeakingPrompts(level),
  });
}
