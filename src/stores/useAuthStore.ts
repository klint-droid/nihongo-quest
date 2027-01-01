import { create } from 'zustand';

import { authApi } from '@/services/api/authApi';
import { setUnauthorizedHandler } from '@/services/api/client';
import { MOCK_USER_PROFILE } from '@/services/mock/mockData';
import { tokenStorage } from '@/services/storage/secureStore';
import { ExperienceLevel, UserProfile } from '@/types/auth';

interface AuthState {
  user: UserProfile;
  isSignedIn: boolean;
  sessionRestored: boolean;
  hasCompletedOnboarding: boolean;
  setUserProfile: (patch: Partial<UserProfile>) => void;
  setAuthenticatedSession: (user: UserProfile) => void;
  restoreSession: () => Promise<void>;
  completeOnboarding: (level: ExperienceLevel, dailyGoalMinutes: number, dailyXpTarget: number) => void;
  signInDemo: (displayName: string, email: string) => void;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  signOutDemo: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  setUnauthorizedHandler(() => {
    set({ isSignedIn: false });
  });

  return {
    user: MOCK_USER_PROFILE,
    isSignedIn: false,
    sessionRestored: false,
    hasCompletedOnboarding: true,

    setUserProfile: (patch) =>
      set((state) => ({
        user: { ...state.user, ...patch },
      })),

    setAuthenticatedSession: (user) =>
      set({
        user,
        isSignedIn: true,
        sessionRestored: true,
      }),

    restoreSession: async () => {
      const token = await tokenStorage.getAccessToken();
      if (!token) {
        set({ isSignedIn: false, sessionRestored: true });
        return;
      }
      try {
        const user = await authApi.getCurrentUser();
        set({ user, isSignedIn: true, sessionRestored: true });
      } catch {
        // Keep user signed out if token is invalid/expired; network offline leaves cached state safe
        set({ isSignedIn: false, sessionRestored: true });
      }
    },

    completeOnboarding: (level, dailyGoalMinutes, dailyXpTarget) =>
      set((state) => ({
        hasCompletedOnboarding: true,
        user: {
          ...state.user,
          experienceLevel: level,
          dailyGoalMinutes,
          dailyXpTarget,
        },
      })),

    signInDemo: (displayName, email) =>
      set((state) => ({
        isSignedIn: true,
        user: {
          ...state.user,
          displayName,
          email,
        },
      })),

    signOut: async () => {
      try {
        await authApi.logout();
      } catch {
        await tokenStorage.clearTokens();
      }
      set({ isSignedIn: false, user: MOCK_USER_PROFILE });
    },

    deleteAccount: async () => {
      await authApi.deleteAccount();
      set({ isSignedIn: false, user: MOCK_USER_PROFILE });
    },

    signOutDemo: async () => {
      await tokenStorage.clearTokens();
      set({ isSignedIn: false });
    },
  };
});
