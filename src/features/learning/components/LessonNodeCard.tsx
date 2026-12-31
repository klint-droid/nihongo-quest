import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { LessonStatus, LessonSummary } from '@/types/learning';

export interface LessonNodeCardProps {
  lesson: LessonSummary;
  effectiveStatus: LessonStatus;
  onPress: () => void;
}

const LESSON_ICON: Record<LessonSummary['type'], keyof typeof Ionicons.glyphMap> = {
  kana: 'language',
  vocabulary: 'book',
  grammar: 'construct',
  listening: 'headset',
  speaking: 'mic',
  review: 'refresh',
};

export function LessonNodeCard({ lesson, effectiveStatus, onPress }: LessonNodeCardProps) {
  const { colors } = useColorTheme();
  const isLocked = effectiveStatus === 'locked';
  const isCompleted = effectiveStatus === 'completed';

  const iconBg = isLocked
    ? colors.surfaceMuted
    : isCompleted
      ? colors.primarySoft
      : colors.highlightSoft;
  const iconColor = isLocked
    ? colors.textMuted
    : isCompleted
      ? colors.primary
      : colors.highlightText;

  return (
    <Card
      onPress={isLocked ? undefined : onPress}
      variant={isCompleted ? 'primarySoft' : 'default'}
      elevated={!isLocked}
      accessibilityLabel={`${lesson.title}, ${effectiveStatus.replace('_', ' ')}`}
      accessibilityHint={isLocked ? 'Complete previous lessons to unlock' : 'Opens lesson details'}
      style={[styles.card, isLocked ? { opacity: 0.72 } : null]}>
      <View style={styles.row}>
        <View style={[styles.iconBadge, { backgroundColor: iconBg, borderColor: iconColor }]}>
          <Ionicons
            name={isLocked ? 'lock-closed' : isCompleted ? 'checkmark' : LESSON_ICON[lesson.type]}
            size={24}
            color={iconColor}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {lesson.title}
            </Text>
            <Text style={[styles.preview, { color: isLocked ? colors.textMuted : colors.primary }]}>
              {lesson.japanesePreview}
            </Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {lesson.subtitle}
          </Text>
          <View style={styles.metaRow}>
            <Badge
              label={`+${lesson.xpReward} XP`}
              tone={isLocked ? 'neutral' : 'highlight'}
              icon="star"
            />
            <Badge
              label={`${lesson.estimatedMinutes} min`}
              tone={isCompleted ? 'primary' : 'neutral'}
              icon="time-outline"
            />
            {effectiveStatus === 'in_progress' ? (
              <Badge label="Continue" tone="accent" />
            ) : null}
          </View>
        </View>

        {!isLocked ? (
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.bodyBold,
    flex: 1,
  },
  preview: {
    ...Typography.label,
    fontWeight: '700',
  },
  subtitle: {
    ...Typography.label,
    fontWeight: '400',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 2,
  },
});
