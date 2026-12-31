import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Radius, Shadows, Spacing, TouchTarget, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { triggerLightImpact } from '@/utils/haptics';

export type ButtonVariant =
  | 'primary'
  | 'bright'
  | 'white'
  | 'secondary'
  | 'accent'
  | 'info'
  | 'writing'
  | 'outline'
  | 'ghost';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  pill = false,
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  accessibilityHint,
  style,
}: ButtonProps) {
  const { colors } = useColorTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(scale.value, { damping: 18, stiffness: 320 }) }],
  }));

  const palette = (() => {
    if (disabled) {
      return {
        bg: colors.disabledBg,
        border: 'transparent',
        text: colors.disabledText,
        shadow: false,
      };
    }
    switch (variant) {
      case 'bright':
        return {
          bg: colors.primaryBright,
          border: 'transparent',
          text: colors.textOnBright,
          shadow: false,
        };
      case 'white':
        return {
          bg: '#FFFFFF',
          border: 'transparent',
          text: '#245C46',
          shadow: true,
        };
      case 'secondary':
        return {
          bg: colors.highlightSoft,
          border: 'transparent',
          text: colors.highlightText,
          shadow: false,
        };
      case 'accent':
        return {
          bg: colors.accent,
          border: 'transparent',
          text: '#FFFFFF',
          shadow: true,
        };
      case 'info':
        return {
          bg: colors.info,
          border: 'transparent',
          text: '#FFFFFF',
          shadow: false,
        };
      case 'writing':
        return {
          bg: colors.writing,
          border: 'transparent',
          text: '#FFFFFF',
          shadow: false,
        };
      case 'outline':
        return {
          bg: colors.surface,
          border: colors.borderStrong,
          text: colors.text,
          shadow: false,
        };
      case 'ghost':
        return {
          bg: 'transparent',
          border: 'transparent',
          text: colors.primary,
          shadow: false,
        };
      case 'primary':
      default:
        return {
          bg: colors.primary,
          border: 'transparent',
          text: colors.textOnPrimary,
          shadow: true,
        };
    }
  })();

  const minHeight = size === 'lg' ? TouchTarget.buttonHeight : size === 'sm' ? 40 : TouchTarget.min;
  const borderRadius = pill ? Radius.pill : size === 'sm' ? Radius.pill : Radius.lg;

  const handlePress = () => {
    triggerLightImpact();
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      disabled={disabled || loading}
      onPressIn={() => {
        scale.value = 0.97;
      }}
      onPressOut={() => {
        scale.value = 1;
      }}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.base,
        palette.shadow ? Shadows.soft : null,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderRadius,
          minHeight,
          alignSelf: fullWidth ? 'stretch' : 'auto',
          paddingHorizontal: size === 'sm' ? Spacing.md : size === 'lg' ? Spacing.xl : Spacing.lg,
        },
        animatedStyle,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.text} size="small" />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <Ionicons name={leftIcon} size={size === 'sm' ? 16 : 19} color={palette.text} /> : null}
          <Text
            style={[
              styles.label,
              size === 'sm' ? styles.labelSm : null,
              { color: palette.text },
            ]}
            numberOfLines={1}>
            {title}
          </Text>
          {rightIcon ? <Ionicons name={rightIcon} size={size === 'sm' ? 15 : 18} color={palette.text} /> : null}
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
  },
  label: {
    ...Typography.bodyBold,
    letterSpacing: 0.1,
  },
  labelSm: {
    ...Typography.label,
    fontFamily: Typography.bodyBold.fontFamily,
  },
});
