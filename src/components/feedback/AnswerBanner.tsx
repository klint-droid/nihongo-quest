import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';

import { Button } from '@/components/ui/Button';
import { Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { triggerErrorHaptic, triggerSuccessHaptic } from '@/utils/haptics';

export interface AnswerBannerProps {
  isCorrect: boolean;
  explanation: string;
  onContinue: () => void;
  continueLabel?: string;
}

export function AnswerBanner({
  isCorrect,
  explanation,
  onContinue,
  continueLabel = 'Continue',
}: AnswerBannerProps) {
  const { colors } = useColorTheme();
  const bg = isCorrect ? colors.successSoft : colors.errorSoft;
  const fg = isCorrect ? colors.success : colors.error;

  useEffect(() => {
    if (isCorrect) {
      triggerSuccessHaptic();
    } else {
      triggerErrorHaptic();
    }
  }, [isCorrect]);

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      style={[
        styles.banner,
        Shadows.floating,
        {
          backgroundColor: bg,
        },
      ]}
      accessibilityRole="alert">
      <View style={styles.headerRow}>
        <View style={[styles.iconCircle, { backgroundColor: fg }]}>
          <Ionicons
            name={isCorrect ? 'checkmark' : 'close'}
            size={20}
            color="#FFFFFF"
          />
        </View>
        <Text style={[styles.title, { color: fg }]}>
          {isCorrect ? 'Subarashii! Spot on' : 'Not quite — try noting this'}
        </Text>
      </View>
      <Text style={[styles.explanation, { color: colors.text }]}>{explanation}</Text>
      <Button
        title={continueLabel}
        onPress={onContinue}
        variant={isCorrect ? 'primary' : 'accent'}
        fullWidth
        pill
        rightIcon="arrow-forward"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.h3,
    flex: 1,
  },
  explanation: {
    ...Typography.body,
  },
});
