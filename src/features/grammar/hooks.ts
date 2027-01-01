import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';
import { JlptLevel } from '@/types/learning';

export function useGrammarPoints(level?: JlptLevel) {
  return useQuery({
    queryKey: ['grammar', 'points', level ?? 'all'],
    queryFn: () => contentApi.getGrammarPoints(level),
  });
}
