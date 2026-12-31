import { Stack } from 'expo-router';
import React from 'react';

import { useColorTheme } from '@/hooks/useColorTheme';

export default function AuthLayout() {
  const { colors } = useColorTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="register" />
      <Stack.Screen name="login" />
    </Stack>
  );
}
