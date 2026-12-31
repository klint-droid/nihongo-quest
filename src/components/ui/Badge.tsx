import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export type BadgeTone =
  | 'primary'
  | 'forest'
  | 'highlight'
  | 'accent'
  | 'info'
  | 'peach'
  | 'writing'
  | 'translucent'
  | 'neutral';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, tone = 'neutral', icon, style }: BadgeProps) {
  const { colors } = useColorTheme();

  const palette = (() => {
    switch (tone) {
      case 'primary':
        return { bg: colors.primarySoft, text: colors.primary };
      case 'forest':
        return { bg: '#245C46', text: '#FFFFFF' };
      case 'highlight':
        return { bg: colors.highlightSoft, text: colors.highlightText };
      case 'accent':
        return { bg: colors.accentSoft, text: colors.accent };
      case 'info':
        return { bg: colors.infoSoft, text: colors.info };
      case 'peach':
        return { bg: colors.peachSoft, text: colors.peach };
      case 'writing':
        return { bg: colors.writingSoft, text: colors.writing };
      case 'translucent':
        return { bg: 'rgba(255, 255, 255, 0.2)', text: '#FFFFFF' };
      case 'neutral':
      default:
        return { bg: colors.surfaceWarm, text: colors.textSecondary };
    }
  })();

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      {icon ? <Ionicons name={icon} size={13} color={palette.text} /> : null}
      <Text style={[styles.label, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  label: {
    ...Typography.caption,
  },
});
