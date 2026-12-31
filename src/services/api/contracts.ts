import {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  UserProfile,
} from '@/types/auth';
import {
  Achievement,
  DailyChallenge,
  GamificationStats,
  LessonResultSummary,
} from '@/types/gamification';
import {
  CourseSummary,
  ExerciseItem,
  GrammarPoint,
  JapanesePhrase,
  KanaCharacter,
  LearningUnit,
  LessonSummary,
  SpeakingPrompt,
} from '@/types/learning';

/**
 * Service contracts mirroring the planned Spring Boot REST API
 * (Spring Security + JWT + Spring Data JPA + MySQL).
 *
 * Swap the mock repositories in `src/services/mock/` for Axios implementations
 * of these interfaces when the backend is ready.
 */
export interface AuthService {
  login(payload: LoginPayload): Promise<AuthResponse>;
  register(payload: RegisterPayload): Promise<AuthResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<UserProfile>;
}

export interface CourseService {
  getActiveCourse(): Promise<CourseSummary>;
  getUnits(courseId: string): Promise<LearningUnit[]>;
}

export interface LessonService {
  getLessonById(lessonId: string): Promise<LessonSummary>;
  getRecommendedLessons(): Promise<LessonSummary[]>;
  submitLessonResult(result: LessonResultSummary): Promise<LessonResultSummary>;
}

export interface ExerciseService {
  getExercisesForLesson(lessonId: string): Promise<ExerciseItem[]>;
}

export interface VocabularyService {
  getVocabularyDeck(): Promise<JapanesePhrase[]>;
  getKanaCharacters(): Promise<KanaCharacter[]>;
}

export interface GrammarService {
  getGrammarPoints(): Promise<GrammarPoint[]>;
}

export interface SpeakingService {
  getSpeakingPrompts(): Promise<SpeakingPrompt[]>;
}

/**
 * Planned backend endpoint for phoneme/mora-level Japanese pronunciation assessment
 * (e.g., Spring Boot forwarding recorded .m4a audio to Azure Speech or Whisper).
 */
export interface PronunciationAssessmentRequest {
  promptId: string;
  expectedJapanese: string;
  audioUri: string;
}

export interface PronunciationChunkScore {
  text: string;
  status: 'matched' | 'close' | 'missed';
  score: number;
}

export interface PronunciationAssessmentResponse {
  overallScore: number;
  accuracyScore: number;
  fluencyScore: number;
  chunks: PronunciationChunkScore[];
}

export interface PronunciationAssessmentService {
  assessRecording(request: PronunciationAssessmentRequest): Promise<PronunciationAssessmentResponse>;
}

export interface ProgressService {
  getStats(): Promise<GamificationStats>;
  recordLessonCompletion(lessonId: string, xpEarned: number): Promise<GamificationStats>;
}

export interface GamificationService {
  getAchievements(): Promise<Achievement[]>;
  getDailyChallenge(): Promise<DailyChallenge>;
}
