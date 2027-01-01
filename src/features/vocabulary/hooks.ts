import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';
import { JlptLevel } from '@/types/learning';

export function useVocabularyDeck(level?: JlptLevel) {
  return useQuery({
    queryKey: ['vocabulary', 'deck', level ?? 'all'],
    queryFn: () => contentApi.getVocabularyDeck(level),
  });
}
