import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading your Japanese quest...' }: LoadingStateProps) {
  const { colors } = useColorTheme();

  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel={message}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.text, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    gap: Spacing.md,
  },
  text: {
    ...Typography.body,
    textAlign: 'center',
  },
});
