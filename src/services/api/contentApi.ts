import { apiClient } from '@/services/api/client';
import {
  CourseOverview,
  CourseSummary,
  GrammarPoint,
  JapanesePhrase,
  JlptLevel,
  KanaCharacter,
  KanjiCharacter,
  LessonSummary,
  ReadingPassage,
  SpeakingPrompt,
} from '@/types/learning';

/**
 * Live Axios API repository for Japanese learning content
 * served by the Spring Boot + MySQL 8 backend (`/api/v1/*`).
 */
export const contentApi = {
  async getCourses(): Promise<CourseOverview[]> {
    const { data } = await apiClient.get<CourseOverview[]>('/courses');
    return data;
  },

  async getActiveCourse(): Promise<CourseSummary> {
    const { data } = await apiClient.get<CourseSummary>('/courses/active');
    return data;
  },

  async getCourseByLevel(level: JlptLevel): Promise<CourseSummary> {
    const { data } = await apiClient.get<CourseSummary>(`/courses/${encodeURIComponent(level)}`);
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

  async getVocabularyDeck(level?: JlptLevel): Promise<JapanesePhrase[]> {
    const { data } = await apiClient.get<JapanesePhrase[]>('/vocabulary', {
      params: level ? { level } : undefined,
    });
    return data;
  },

  async getKanaCharacters(): Promise<KanaCharacter[]> {
    const { data } = await apiClient.get<KanaCharacter[]>('/kana');
    return data;
  },

  async getKanjiCharacters(level?: JlptLevel): Promise<KanjiCharacter[]> {
    const { data } = await apiClient.get<KanjiCharacter[]>('/kanji', {
      params: level ? { level } : undefined,
    });
    return data;
  },

  async getGrammarPoints(level?: JlptLevel): Promise<GrammarPoint[]> {
    const { data } = await apiClient.get<GrammarPoint[]>('/grammar', {
      params: level ? { level } : undefined,
    });
    return data;
  },

  async getSpeakingPrompts(level?: JlptLevel): Promise<SpeakingPrompt[]> {
    const { data } = await apiClient.get<SpeakingPrompt[]>('/speaking/prompts', {
      params: level ? { level } : undefined,
    });
    return data;
  },

  async getReadingPassages(level?: JlptLevel): Promise<ReadingPassage[]> {
    const { data } = await apiClient.get<ReadingPassage[]>('/reading', {
      params: level ? { level } : undefined,
    });
    return data;
  },
};
