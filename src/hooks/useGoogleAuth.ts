import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { authApi } from '@/services/api/authApi';
import { getApiConfig } from '@/services/api/config';
import { useAuthStore, useOnboardingStore } from '@/stores';
import { ApiErrorResponse } from '@/types/api';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const CALLBACK_PATH = '/auth/google-callback.html';

let activeOAuthCsrf: string | null = null;
let nativeConfiguredForClientId: string | null = null;

type NativeGoogleSignInModule = typeof import('@react-native-google-signin/google-signin');

let cachedNativeModule: NativeGoogleSignInModule | null | undefined;

function loadNativeGoogleSignIn(): NativeGoogleSignInModule | null {
  if (Platform.OS === 'web') {
    return null;
  }
  // Never load native Google Sign-In inside Expo Go (module is not bundled there).
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return null;
  }
  if (cachedNativeModule !== undefined) {
    return cachedNativeModule;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@react-native-google-signin/google-signin') as NativeGoogleSignInModule;
    cachedNativeModule = mod?.GoogleSignin ? mod : null;
  } catch {
    cachedNativeModule = null;
  }
  return cachedNativeModule;
}

export function getActiveOAuthCsrf(): string | null {
  return activeOAuthCsrf;
}

export function clearActiveOAuthCsrf(): void {
  activeOAuthCsrf = null;
}

export interface GoogleAuthState {
  isConfigured: boolean;
  isLoading: boolean;
  redirectUri: string;
  signInWithGoogle: () => Promise<{ success: boolean; errorMessage?: string }>;
}

function extractError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const candidate = (error as Partial<ApiErrorResponse>).message;
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate;
    }
  }
  return 'Could not complete Google Sign-In. Check your network and backend configuration.';
}

function extractNativeError(
  error: unknown,
  mod: NativeGoogleSignInModule,
): { cancelled: boolean; message?: string } {
  if (mod.isErrorWithCode(error)) {
    if (error.code === mod.statusCodes.SIGN_IN_CANCELLED) {
      return { cancelled: true };
    }
    if (error.code === mod.statusCodes.IN_PROGRESS) {
      return { cancelled: false, message: 'Google Sign-In is already in progress.' };
    }
    if (error.code === mod.statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      return {
        cancelled: false,
        message: 'Google Play Services is not available or needs an update on this device.',
      };
    }
    if (error.code === '10' || error.code === 'DEVELOPER_ERROR') {
      return {
        cancelled: false,
        message:
          'Google Sign-In configuration mismatch (code 10). Check that your Android OAuth Client ID matches package "com.klint.nihongoquest" and this APK SHA-1 fingerprint.',
      };
    }
  }
  return { cancelled: false, message: extractError(error) };
}

function deriveOrigin(baseUrl: string): string {
  return baseUrl.replace(/\/api\/v1\/?$/i, '').replace(/\/+$/, '');
}

function resolveGoogleRedirectUri(baseUrl: string): string {
  const envRedirect = process.env.EXPO_PUBLIC_GOOGLE_REDIRECT_URI?.trim() ?? '';
  // Ignore deprecated Expo AuthSession proxy URLs (`auth.expo.io`).
  if (envRedirect.length > 0 && !envRedirect.includes('auth.expo.io')) {
    return envRedirect;
  }
  const origin = deriveOrigin(baseUrl);
  if (origin.startsWith('https://')) {
    return `${origin}${CALLBACK_PATH}`;
  }
  return '';
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

/**
 * Reusable Google Sign-In hook:
 * - In standalone APKs / Development Builds: uses native Google Sign-In bottom sheet
 *   (`@react-native-google-signin/google-signin`) — zero browser tab or redirect URI.
 * - In Expo Go: lazily skips the native module and falls back to the backend HTTPS
 *   callback bridge (`/auth/google-callback.html`).
 *
 * Both flows send the Google `id_token` to `POST /api/v1/auth/google`.
 */
export function useGoogleAuth(): GoogleAuthState {
  const setAuthenticatedSession = useAuthStore((state) => state.setAuthenticatedSession);
  const markOnboardingComplete = useOnboardingStore((state) => state.markOnboardingComplete);
  const [isLoading, setIsLoading] = useState(false);

  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() ?? '';
  const apiConfig = useMemo(() => getApiConfig(), []);
  const redirectUri = useMemo(() => resolveGoogleRedirectUri(apiConfig.baseUrl), [apiConfig.baseUrl]);
  const nativeModule = useMemo(() => loadNativeGoogleSignIn(), []);

  const isConfigured =
    webClientId.length > 0 && (nativeModule !== null || redirectUri.length > 0);

  const signInWithGoogle = useCallback(async () => {
    if (webClientId.length === 0) {
      return {
        success: false,
        errorMessage:
          'Google Sign-In is not configured yet. Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID to your environment and rebuild.',
      };
    }

    setIsLoading(true);
    try {
      // Warm up Render free-tier backend while the user picks a Google account.
      const healthUrl = `${apiConfig.baseUrl.replace(/\/+$/, '')}/health`;
      fetch(healthUrl).catch(() => undefined);

      // 1. Native Google Sign-In popup (APK / Development Build)
      if (nativeModule !== null) {
        if (nativeConfiguredForClientId !== webClientId) {
          nativeModule.GoogleSignin.configure({
            webClientId,
            scopes: ['email', 'profile'],
          });
          nativeConfiguredForClientId = webClientId;
        }

        if (Platform.OS === 'android') {
          await nativeModule.GoogleSignin.hasPlayServices({
            showPlayServicesUpdateDialog: true,
          });
        }

        try {
          // Clear any cached native Google session so the account picker always appears.
          await nativeModule.GoogleSignin.signOut().catch(() => undefined);
          const response = await nativeModule.GoogleSignin.signIn();
          if (response.type !== 'success') {
            return { success: false };
          }

          const idToken = response.data.idToken;
          if (!idToken) {
            return {
              success: false,
              errorMessage:
                'Google did not return an ID token. Verify EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is your Web OAuth Client ID.',
            };
          }

          const authResponse = await authApi.loginWithGoogle(idToken);
          setAuthenticatedSession(authResponse.user);
          await markOnboardingComplete();
          return { success: true };
        } catch (nativeErr) {
          const parsed = extractNativeError(nativeErr, nativeModule);
          if (parsed.cancelled) {
            return { success: false };
          }
          return {
            success: false,
            errorMessage: parsed.message,
          };
        }
      }

      // 2. Fallback for Expo Go (browser HTTPS callback bridge)
      if (redirectUri.length === 0) {
        return {
          success: false,
          errorMessage:
            'Google Sign-In needs an HTTPS callback URL in Expo Go. Set EXPO_PUBLIC_API_BASE_URL to your Render URL.',
        };
      }

      const returnUrl = Linking.createURL('auth/callback');
      const [csrfBytes, nonceBytes] = await Promise.all([
        Crypto.getRandomBytesAsync(16),
        Crypto.getRandomBytesAsync(16),
      ]);
      const csrf = bytesToHex(csrfBytes);
      const nonce = bytesToHex(nonceBytes);
      activeOAuthCsrf = csrf;

      const statePayload = JSON.stringify({ r: returnUrl, c: csrf });

      const query = new URLSearchParams({
        client_id: webClientId,
        redirect_uri: redirectUri,
        response_type: 'id_token',
        scope: 'openid email profile',
        nonce,
        prompt: 'select_account',
        state: statePayload,
      });

      const authUrl = `${GOOGLE_AUTH_ENDPOINT}?${query.toString()}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, returnUrl);

      if (result.type === 'cancel' || result.type === 'dismiss') {
        return { success: false };
      }

      if (result.type !== 'success' || !result.url) {
        return {
          success: false,
          errorMessage: 'Google Sign-In did not complete. Please try again.',
        };
      }

      const parsed = Linking.parse(result.url);
      const returnedState =
        typeof parsed.queryParams?.state === 'string' ? parsed.queryParams.state : '';

      if (activeOAuthCsrf === null) {
        return { success: useAuthStore.getState().isSignedIn };
      }

      if (returnedState !== activeOAuthCsrf) {
        clearActiveOAuthCsrf();
        return {
          success: false,
          errorMessage: 'Security check failed during Google Sign-In. Please try again.',
        };
      }

      clearActiveOAuthCsrf();

      const oauthError =
        typeof parsed.queryParams?.error === 'string' ? parsed.queryParams.error : '';
      if (oauthError.length > 0) {
        if (oauthError === 'access_denied') {
          return { success: false };
        }
        return {
          success: false,
          errorMessage: `Google Sign-In error: ${oauthError}. Check your authorized redirect URI in Google Cloud Console.`,
        };
      }

      const idToken =
        typeof parsed.queryParams?.id_token === 'string' ? parsed.queryParams.id_token : '';
      if (idToken.length === 0) {
        return {
          success: false,
          errorMessage: 'Google did not return an ID token. Check your Web OAuth Client ID setup.',
        };
      }

      const authResponse = await authApi.loginWithGoogle(idToken);
      setAuthenticatedSession(authResponse.user);
      await markOnboardingComplete();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        errorMessage: extractError(error),
      };
    } finally {
      setIsLoading(false);
    }
  }, [
    apiConfig.baseUrl,
    markOnboardingComplete,
    nativeModule,
    redirectUri,
    setAuthenticatedSession,
    webClientId,
  ]);

  return {
    isConfigured,
    isLoading,
    redirectUri,
    signInWithGoogle,
  };
}
