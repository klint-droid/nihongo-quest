import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';

export function useVocabularyDeck() {
  return useQuery({
    queryKey: ['vocabulary', 'deck'],
    queryFn: () => contentApi.getVocabularyDeck(),
  });
}
