import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui';
import { Palette, Typography } from '@/constants/designSystem';
import { clearActiveOAuthCsrf, getActiveOAuthCsrf } from '@/hooks/useGoogleAuth';
import { useColorTheme } from '@/hooks/useColorTheme';
import { authApi } from '@/services/api/authApi';
import { useAuthStore, useOnboardingStore } from '@/stores';

/**
 * Deep-link fallback route for `/auth/callback` when Android opens Expo Go via
 * an `intent://` redirect instead of resolving inside `openAuthSessionAsync`.
 */
export default function GoogleAuthCallbackScreen() {
  const { colors } = useColorTheme();
  const params = useLocalSearchParams<{
    id_token?: string;
    state?: string;
    error?: string;
  }>();
  const setAuthenticatedSession = useAuthStore((state) => state.setAuthenticatedSession);
  const markOnboardingComplete = useOnboardingStore((state) => state.markOnboardingComplete);
  const handledRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (handledRef.current) {
      return;
    }
    handledRef.current = true;

    async function finishSignIn() {
      const idToken = typeof params.id_token === 'string' ? params.id_token : '';
      const returnedState = typeof params.state === 'string' ? params.state : '';
      const oauthError = typeof params.error === 'string' ? params.error : '';

      const expectedCsrf = getActiveOAuthCsrf();
      if (expectedCsrf === null) {
        router.replace(useAuthStore.getState().isSignedIn ? '/(tabs)' : '/(auth)/login');
        return;
      }

      if (returnedState !== expectedCsrf) {
        clearActiveOAuthCsrf();
        setErrorMessage('Security check failed during Google Sign-In. Please try again.');
        return;
      }

      clearActiveOAuthCsrf();

      if (oauthError.length > 0) {
        setErrorMessage(
          oauthError === 'access_denied'
            ? 'Google Sign-In was cancelled.'
            : `Google Sign-In error: ${oauthError}.`,
        );
        return;
      }

      if (idToken.length === 0) {
        setErrorMessage('Google did not return an ID token. Please try again.');
        return;
      }

      try {
        const authResponse = await authApi.loginWithGoogle(idToken);
        setAuthenticatedSession(authResponse.user);
        await markOnboardingComplete();
        router.replace('/(tabs)');
      } catch {
        setErrorMessage('Could not verify your Google account with the server. Please try again.');
      }
    }

    void finishSignIn();
  }, [markOnboardingComplete, params.error, params.id_token, params.state, setAuthenticatedSession]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {errorMessage ? (
        <>
          <Text style={[Typography.h2, { color: Palette.red, textAlign: 'center' }]}>
            Sign-In Interrupted
          </Text>
          <Text style={[Typography.body, styles.message, { color: colors.textSecondary }]}>
            {errorMessage}
          </Text>
          <Button title="Back to Log In" onPress={() => router.replace('/(auth)/login')} />
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={Palette.forest} />
          <Text style={[Typography.body, styles.message, { color: colors.textSecondary }]}>
            Completing Google Sign-In…
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  message: {
    textAlign: 'center',
  },
});
