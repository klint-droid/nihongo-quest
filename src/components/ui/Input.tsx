import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { Radius, Spacing, TouchTarget, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  style,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const { colors } = useColorTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
      ? colors.primary
      : colors.borderStrong;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.surface,
            borderColor,
          },
        ]}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={20}
            color={error ? colors.error : focused ? colors.primary : colors.textSecondary}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text }, style]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          accessibilityLabel={label}
          {...rest}
        />
      </View>
      {error ? (
        <Text style={[styles.message, { color: colors.error }]} accessibilityRole="alert">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[styles.message, { color: colors.textSecondary }]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    ...Typography.label,
    marginLeft: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.buttonHeight,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.md,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    ...Typography.body,
    flex: 1,
    paddingVertical: Spacing.sm,
  },
  message: {
    ...Typography.caption,
    marginLeft: Spacing.xs,
  },
});
