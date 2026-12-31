import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';

export function useGrammarPoints() {
  return useQuery({
    queryKey: ['grammar', 'points'],
    queryFn: () => contentApi.getGrammarPoints(),
  });
}
