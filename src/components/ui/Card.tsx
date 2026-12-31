import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Radius, Shadows, Spacing } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { triggerSelectionHaptic } from '@/utils/haptics';

export interface CardProps {
  children: React.ReactNode;
  variant?:
    | 'default'
    | 'warm'
    | 'primarySoft'
    | 'forest'
    | 'accentSoft'
    | 'highlightSoft'
    | 'infoSoft'
    | 'peachSoft'
    | 'writingSoft';
  elevated?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  padding?: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({
  children,
  variant = 'default',
  elevated = true,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  style,
  padding = Spacing.lg,
}: CardProps) {
  const { colors } = useColorTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(scale.value, { damping: 18, stiffness: 320 }) }],
  }));

  const bgMap: Record<NonNullable<CardProps['variant']>, string> = {
    default: colors.surface,
    warm: colors.surfaceWarm,
    primarySoft: colors.primarySoft,
    forest: '#245C46',
    accentSoft: colors.accentSoft,
    highlightSoft: colors.highlightSoft,
    infoSoft: colors.infoSoft,
    peachSoft: colors.peachSoft,
    writingSoft: colors.writingSoft,
  };

  const cardStyles: StyleProp<ViewStyle> = [
    styles.card,
    {
      backgroundColor: bgMap[variant],
      borderColor: variant === 'forest' ? 'transparent' : colors.border,
      borderWidth: variant === 'default' ? 1 : 0,
      padding,
    },
    elevated ? (variant === 'forest' ? Shadows.floating : Shadows.card) : null,
    style,
  ];

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={() => {
          triggerSelectionHaptic();
          onPress();
        }}
        onPressIn={() => {
          scale.value = 0.98;
        }}
        onPressOut={() => {
          scale.value = 1;
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={[cardStyles, animatedStyle]}>
        {children}
      </AnimatedPressable>
    );
  }

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
  },
});
