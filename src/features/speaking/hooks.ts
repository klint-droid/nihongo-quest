import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';

export function useSpeakingPrompts() {
  return useQuery({
    queryKey: ['speaking', 'prompts'],
    queryFn: () => contentApi.getSpeakingPrompts(),
  });
}
