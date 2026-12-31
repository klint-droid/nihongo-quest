import {
  CourseService,
  GamificationService,
  GrammarService,
  LessonService,
  ProgressService,
  SpeakingService,
  VocabularyService,
} from '@/services/api/contracts';
import {
  MOCK_ACHIEVEMENTS,
  MOCK_COURSE,
  MOCK_DAILY_CHALLENGE,
  MOCK_GRAMMAR_POINTS,
  MOCK_INITIAL_STATS,
  MOCK_KANA_CHARACTERS,
  MOCK_SPEAKING_PROMPTS,
  MOCK_VOCABULARY,
} from '@/services/mock/mockData';
import { LessonSummary } from '@/types/learning';

function findLesson(lessonId: string): LessonSummary | undefined {
  for (const unit of MOCK_COURSE.units) {
    const found = unit.lessons.find((lesson) => lesson.id === lessonId);
    if (found) {
      return found;
    }
  }
  return undefined;
}

/**
 * Mock repository implementations for local UI development.
 * Clearly separated so real Spring Boot API repositories can replace them cleanly.
 */
export const mockCourseRepository: CourseService = {
  async getActiveCourse() {
    return MOCK_COURSE;
  },
  async getUnits() {
    return MOCK_COURSE.units;
  },
};

export const mockLessonRepository: LessonService = {
  async getLessonById(lessonId: string) {
    const lesson = findLesson(lessonId);
    if (!lesson) {
      throw new Error(`Lesson "${lessonId}" was not found in local demo content.`);
    }
    return lesson;
  },
  async getRecommendedLessons() {
    return MOCK_COURSE.units
      .flatMap((unit) => unit.lessons)
      .filter((lesson) => lesson.status !== 'locked')
      .slice(0, 3);
  },
  async submitLessonResult(result) {
    return result;
  },
};

export const mockVocabularyRepository: VocabularyService = {
  async getVocabularyDeck() {
    return MOCK_VOCABULARY;
  },
  async getKanaCharacters() {
    return MOCK_KANA_CHARACTERS;
  },
};

export const mockGrammarRepository: GrammarService = {
  async getGrammarPoints() {
    return MOCK_GRAMMAR_POINTS;
  },
};

export const mockSpeakingRepository: SpeakingService = {
  async getSpeakingPrompts() {
    return MOCK_SPEAKING_PROMPTS;
  },
};

export const mockProgressRepository: ProgressService = {
  async getStats() {
    return MOCK_INITIAL_STATS;
  },
  async recordLessonCompletion(_lessonId, xpEarned) {
    return {
      ...MOCK_INITIAL_STATS,
      totalXp: MOCK_INITIAL_STATS.totalXp + xpEarned,
      todayXp: MOCK_INITIAL_STATS.todayXp + xpEarned,
      lessonsCompleted: MOCK_INITIAL_STATS.lessonsCompleted + 1,
    };
  },
};

export const mockGamificationRepository: GamificationService = {
  async getAchievements() {
    return MOCK_ACHIEVEMENTS;
  },
  async getDailyChallenge() {
    return MOCK_DAILY_CHALLENGE;
  },
};
