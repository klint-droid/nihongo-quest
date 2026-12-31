import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ui/ProgressBar';
import { Radius, Shadows, Spacing, TouchTarget, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { triggerLightImpact } from '@/utils/haptics';

export interface OnboardingProgressProps {
  currentStep: number; // 1-indexed
  totalSteps: number;
  onBack: () => void;
  onSkip?: () => void;
}

export function OnboardingProgress({
  currentStep,
  totalSteps,
  onBack,
  onSkip,
}: OnboardingProgressProps) {
  const { colors } = useColorTheme();
  const progress = totalSteps > 0 ? currentStep / totalSteps : 0;

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => {
          triggerLightImpact();
          onBack();
        }}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={6}
        style={({ pressed }) => [
          styles.backBtn,
          Shadows.soft,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.72 : 1,
          },
        ]}>
        <Ionicons name="chevron-back" size={22} color={colors.text} />
      </Pressable>

      <View style={styles.barWrap}>
        <ProgressBar
          progress={progress}
          height={10}
          color={colors.primaryBright}
          trackColor={colors.surfaceMuted}
          accessibilityLabel={`Step ${currentStep} of ${totalSteps}`}
        />
      </View>

      {onSkip ? (
        <Pressable
          onPress={() => {
            triggerLightImpact();
            onSkip();
          }}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
          hitSlop={8}
          style={styles.skipBtn}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
        </Pressable>
      ) : (
        <Text style={[styles.stepText, { color: colors.textSecondary }]}>
          {currentStep}/{totalSteps}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backBtn: {
    width: TouchTarget.iconButton,
    height: TouchTarget.iconButton,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barWrap: {
    flex: 1,
  },
  skipBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  skipText: {
    ...Typography.label,
    fontFamily: Typography.bodyBold.fontFamily,
  },
  stepText: {
    ...Typography.caption,
    minWidth: 32,
    textAlign: 'right',
  },
});
