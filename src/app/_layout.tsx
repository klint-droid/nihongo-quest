import {
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/nunito';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useColorTheme } from '@/hooks/useColorTheme';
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
  const fetchServerStats = useGamificationStore((state) => state.fetchServerStats);
  const flushPendingSync = useGamificationStore((state) => state.flushPendingSync);
  const hydrated = useOnboardingStore((state) => state.hydrated);
  const hasCompletedOnboarding = useOnboardingStore((state) => state.hasCompletedOnboarding);
  const didRouteRef = useRef(false);

  useEffect(() => {
    void Promise.all([
      getLocalDatabase().then(() => hydrateOnboarding()),
      restoreSession(),
    ]);
  }, [hydrateOnboarding, restoreSession]);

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
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (!hydrated || (!fontsLoaded && !fontError) || didRouteRef.current) {
      return;
    }
    didRouteRef.current = true;
    if (!hasCompletedOnboarding) {
      router.replace('/(auth)/welcome');
    }
  }, [fontError, fontsLoaded, hasCompletedOnboarding, hydrated]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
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
        <Stack.Screen name="lesson/exercise" />
        <Stack.Screen name="lesson/results" />
        <Stack.Screen name="writing" />
        <Stack.Screen name="vocabulary/flashcards" />
        <Stack.Screen name="grammar" />
        <Stack.Screen name="listening" />
        <Stack.Screen name="achievements" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="settings" />
      </Stack>
    </>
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
