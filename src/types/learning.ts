export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type ScriptType = 'hiragana' | 'katakana' | 'kanji';

export type LessonType = 'vocabulary' | 'kana' | 'grammar' | 'listening' | 'speaking' | 'review';

export type LessonStatus = 'locked' | 'available' | 'in_progress' | 'completed';

export type ExerciseKind = 'multiple_choice' | 'character_match' | 'listen_select' | 'sentence_build';

export interface JapanesePhrase {
  id: string;
  japanese: string;
  furigana?: string;
  romaji: string;
  english: string;
  category: string;
  exampleSentence?: string;
  exampleTranslation?: string;
  audioHint?: string;
  notes?: string;
}

export interface ExerciseOption {
  id: string;
  label: string;
  sublabel?: string;
  isCorrect: boolean;
}

export interface ExerciseItem {
  id: string;
  lessonId: string;
  kind: ExerciseKind;
  prompt: string;
  japanesePrompt?: string;
  romajiHint?: string;
  audioHint?: string;
  options: ExerciseOption[];
  explanation: string;
}

export interface LessonSummary {
  id: string;
  unitId: string;
  title: string;
  subtitle: string;
  japanesePreview: string;
  type: LessonType;
  estimatedMinutes: number;
  xpReward: number;
  orderIndex: number;
  status: LessonStatus;
  phrases: JapanesePhrase[];
  exercises: ExerciseItem[];
}

export interface LearningUnit {
  id: string;
  orderIndex: number;
  title: string;
  japaneseTitle: string;
  description: string;
  accentColor: 'primary' | 'accent' | 'info' | 'writing';
  lessons: LessonSummary[];
}

export interface CourseSummary {
  id: string;
  title: string;
  subtitle: string;
  jlptLevel: JlptLevel;
  units: LearningUnit[];
}

export interface CourseOverview {
  id: string;
  title: string;
  subtitle: string;
  jlptLevel: JlptLevel;
  isActive: boolean;
  totalUnits: number;
  totalLessons: number;
  completedLessons: number;
}

export interface KanaCharacter {
  id: string;
  character: string;
  romaji: string;
  script: ScriptType;
  strokeCount: number;
  mnemonic: string;
  exampleWord: string;
  exampleReading: string;
  exampleMeaning: string;
}

export interface KanjiCharacter {
  id: string;
  character: string;
  onyomi?: string | null;
  kunyomi?: string | null;
  meaning: string;
  strokeCount: number;
  jlptLevel: JlptLevel;
  exampleWord?: string | null;
  exampleReading?: string | null;
  exampleMeaning?: string | null;
}

export interface GrammarPoint {
  id: string;
  pattern: string;
  title: string;
  level: JlptLevel;
  summary: string;
  explanation: string;
  examples: Array<{
    japanese: string;
    romaji: string;
    english: string;
  }>;
}

export interface PronunciationChunk {
  text: string;
  romaji: string;
  meaning: string;
}

export interface RhythmMatchResult {
  pacingScore: number;
  spokenDurationMs: number;
  targetDurationMs: number;
  verdict: 'great_pace' | 'slightly_fast' | 'slightly_slow' | 'too_short';
  verdictLabel: string;
  feedbackTip: string;
}

export interface SpeakingPrompt {
  id: string;
  title: string;
  japanese: string;
  romaji: string;
  english: string;
  difficulty: 'Beginner' | 'Easy' | 'Medium' | 'Hard';
  tip: string;
  category: 'pronunciation' | 'listening';
  targetDurationMs: number;
  referenceWave: number[];
  chunks: PronunciationChunk[];
}

export interface ReadingVocabItem {
  word: string;
  reading: string;
  meaning: string;
}

export interface ReadingQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  japaneseTitle: string;
  jlptLevel: JlptLevel;
  estimatedMinutes: number;
  bodyJapanese: string;
  bodyKana: string;
  translation: string;
  keyVocab: ReadingVocabItem[];
  questions: ReadingQuestion[];
}
