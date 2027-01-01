import { apiClient } from '@/services/api/client';
import { AuthService } from '@/services/api/contracts';
import { tokenStorage } from '@/services/storage/secureStore';
import { AuthResponse, LoginPayload, RegisterPayload, UserProfile } from '@/types/auth';

export interface UpdateProfilePayload {
  displayName?: string;
  avatarEmoji?: string;
  dailyGoalMinutes?: number;
  dailyXpTarget?: number;
}

/**
 * Real Axios implementation of AuthService targeting the Spring Boot backend
 * (`/api/v1/auth/*`). Saves JWT tokens securely in Expo SecureStore.
 */
export const authApi: AuthService & {
  loginWithGoogle(idToken: string): Promise<AuthResponse>;
  updateProfile(payload: UpdateProfilePayload): Promise<UserProfile>;
  deleteAccount(): Promise<void>;
} = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    await tokenStorage.saveTokens(data.tokens);
    return data;
  },

  async loginWithGoogle(idToken: string): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/google', { idToken });
    await tokenStorage.saveTokens(data.tokens);
    return data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<UserProfile> {
    const { data } = await apiClient.patch<UserProfile>('/auth/me', payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    await tokenStorage.saveTokens(data.tokens);
    return data;
  },

  async logout(): Promise<void> {
    const refreshToken = await tokenStorage.getRefreshToken();
    try {
      await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : undefined);
    } finally {
      await tokenStorage.clearTokens();
    }
  },

  async getCurrentUser(): Promise<UserProfile> {
    const { data } = await apiClient.get<UserProfile>('/auth/me');
    return data;
  },

  async deleteAccount(): Promise<void> {
    await apiClient.delete('/auth/me');
    await tokenStorage.clearTokens();
  },
};
