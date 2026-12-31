import { useQuery } from '@tanstack/react-query';

import { contentApi } from '@/services/api/contentApi';

export function useKanaCharacters() {
  return useQuery({
    queryKey: ['kana', 'characters'],
    queryFn: () => contentApi.getKanaCharacters(),
  });
}
