import { apiClient } from '@/services/api/client';
import {
  CourseSummary,
  GrammarPoint,
  JapanesePhrase,
  KanaCharacter,
  LessonSummary,
  SpeakingPrompt,
} from '@/types/learning';

/**
 * Live Axios API repository for Japanese learning content
 * served by the Spring Boot + MySQL 8 backend (`/api/v1/*`).
 */
export const contentApi = {
  async getActiveCourse(): Promise<CourseSummary> {
    const { data } = await apiClient.get<CourseSummary>('/courses/active');
    return data;
  },

  async getRecommendedLessons(): Promise<LessonSummary[]> {
    const { data } = await apiClient.get<LessonSummary[]>('/lessons/recommended');
    return data;
  },

  async getLessonById(lessonId: string): Promise<LessonSummary> {
    const { data } = await apiClient.get<LessonSummary>(`/lessons/${encodeURIComponent(lessonId)}`);
    return data;
  },

  async getVocabularyDeck(): Promise<JapanesePhrase[]> {
    const { data } = await apiClient.get<JapanesePhrase[]>('/vocabulary');
    return data;
  },

  async getKanaCharacters(): Promise<KanaCharacter[]> {
    const { data } = await apiClient.get<KanaCharacter[]>('/kana');
    return data;
  },

  async getGrammarPoints(): Promise<GrammarPoint[]> {
    const { data } = await apiClient.get<GrammarPoint[]>('/grammar');
    return data;
  },

  async getSpeakingPrompts(): Promise<SpeakingPrompt[]> {
    const { data } = await apiClient.get<SpeakingPrompt[]>('/speaking/prompts');
    return data;
  },
};
