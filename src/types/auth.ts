export type ExperienceLevel = 'complete_beginner' | 'knows_kana' | 'basic_sentences';

export interface UserProfile {
  id: string;
  displayName: string;
  username: string;
  email: string;
  avatarEmoji: string;
  levelTitle: string;
  joinedDate: string;
  dailyGoalMinutes: number;
  dailyXpTarget: number;
  experienceLevel: ExperienceLevel;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface AuthResponse {
  user: UserProfile;
  tokens: AuthTokens;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  displayName: string;
  email: string;
  password: string;
}
