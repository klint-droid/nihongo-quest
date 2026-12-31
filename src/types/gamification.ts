export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  target: number;
  unlocked: boolean;
  xpBonus: number;
  category: 'streak' | 'xp' | 'lesson' | 'writing' | 'speaking';
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  completed: number;
  target: number;
  route: '/vocabulary/flashcards' | '/writing' | '/grammar' | '/listening';
}

export interface LessonResultSummary {
  lessonId: string;
  lessonTitle: string;
  xpEarned: number;
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  streakUpdated: boolean;
}

export interface GamificationStats {
  totalXp: number;
  todayXp: number;
  dailyXpTarget: number;
  currentStreak: number;
  bestStreak: number;
  hearts: number;
  maxHearts: number;
  lessonsCompleted: number;
  wordsLearned: number;
}

export interface WeeklyActivityDay {
  date: string;
  day: string;
  xp: number;
  isToday: boolean;
}
