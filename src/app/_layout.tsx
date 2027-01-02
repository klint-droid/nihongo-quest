import {
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/nunito';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router, Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppLaunchSplash } from '@/components/ui/AppLaunchSplash';
import { hydrateLearningCache } from '@/features/learning/hooks';
import { hydrateSpeakingCache } from '@/features/speaking/hooks';
import { useColorTheme } from '@/hooks/useColorTheme';
import { getApiConfig } from '@/services/api/config';
import { getLocalDatabase } from '@/services/storage/database';
import { useAuthStore } from '@/stores/useAuthStore';
import { useGamificationStore } from '@/stores/useGamificationStore';
import { useOnboardingStore } from '@/stores/useOnboardingStore';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

function RootNavigator() {
  const { colors, isDark } = useColorTheme();
  const [fontsLoaded, fontError] = useFonts({
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  const hydrateOnboarding = useOnboardingStore((state) => state.hydrate);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  const sessionRestored = useAuthStore((state) => state.sessionRestored);
  const fetchServerStats = useGamificationStore((state) => state.fetchServerStats);
  const flushPendingSync = useGamificationStore((state) => state.flushPendingSync);
  const hydrated = useOnboardingStore((state) => state.hydrated);
  const hasCompletedOnboarding = useOnboardingStore((state) => state.hasCompletedOnboarding);
  const segments = useSegments();
  const isReady = hydrated && sessionRestored && (fontsLoaded || Boolean(fontError));
  const lastRedirectRef = useRef<string | null>(null);

  useEffect(() => {
    // Wake the backend server during the 3s launch splash so Learn loads faster.
    const { baseUrl } = getApiConfig();
    fetch(`${baseUrl.replace(/\/+$/, '')}/health`).catch(() => undefined);

    void Promise.all([
      getLocalDatabase().then(() => hydrateOnboarding()),
      restoreSession(),
    ]);
  }, [hydrateOnboarding, restoreSession]);

  useEffect(() => {
    if (!sessionRestored) {
      return;
    }
    // Hydrate cached N5–N1 courses, lessons & speaking prompts from SQLite for instant rendering.
    void hydrateLearningCache(queryClient, userId);
    void hydrateSpeakingCache(queryClient);
  }, [sessionRestored, userId]);

  useEffect(() => {
    if (!isSignedIn) {
      return;
    }
    void flushPendingSync().then(() => fetchServerStats());
  }, [fetchServerStats, flushPendingSync, isSignedIn]);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const rootSegment = segments[0];
    const inAuthFlow = rootSegment === '(auth)' || rootSegment === 'auth';

    if (isSignedIn) {
      lastRedirectRef.current = null;
      return;
    }

    if (!inAuthFlow) {
      const target = hasCompletedOnboarding ? '/(auth)/login' : '/(auth)/welcome';
      if (lastRedirectRef.current !== target) {
        lastRedirectRef.current = target;
        router.replace(target);
      }
    }
  }, [hasCompletedOnboarding, isReady, isSignedIn, segments]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {isReady ? (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'slide_from_right',
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="auth/callback" options={{ animation: 'none' }} />
          <Stack.Screen name="lesson/[id]" />
          <Stack.Screen name="unit/[id]" />
          <Stack.Screen name="lesson/exercise" />
          <Stack.Screen name="lesson/results" />
          <Stack.Screen name="writing" />
          <Stack.Screen name="kanji" />
          <Stack.Screen name="vocabulary/flashcards" />
          <Stack.Screen name="grammar" />
          <Stack.Screen name="reading" />
          <Stack.Screen name="listening" />
          <Stack.Screen name="quiz" />
          <Stack.Screen name="streak" />
          <Stack.Screen name="achievements" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="licenses" />
          <Stack.Screen name="terms" />
          <Stack.Screen name="privacy" />
        </Stack>
      ) : null}
      <AppLaunchSplash ready={isReady} fontsReady={fontsLoaded || Boolean(fontError)} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <RootNavigator />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
