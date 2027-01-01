import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Card, ErrorState, ProgressBar, ScreenHeader, Skeleton } from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useActiveCourse } from '@/features/learning';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useGamificationStore } from '@/stores';
import { LessonStatus } from '@/types/learning';
import { extractErrorMessage, triggerLightImpact } from '@/utils';

export default function LearnScreen() {
  const { colors } = useColorTheme();
  const completedLessonIds = useGamificationStore((state) => state.completedLessonIds);
  const { data: course, isLoading, error, refetch } = useActiveCourse();

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.scrollContent}>
          <Skeleton height={44} width="60%" />
          <Skeleton height={88} borderRadius={Radius.xl} />
          <Skeleton height={148} borderRadius={Radius.xl} />
          <Skeleton height={148} borderRadius={Radius.xl} />
          <Skeleton height={148} borderRadius={Radius.xl} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !course) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ErrorState
          message={extractErrorMessage(error, 'Could not load course units.')}
          onRetry={() => {
            void refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const getEffectiveStatus = (lessonId: string, baseStatus: LessonStatus): LessonStatus => {
    if (completedLessonIds.includes(lessonId)) {
      return 'completed';
    }
    return baseStatus;
  };

  const unitSummaries = course.units.map((unit) => {
    const resolved = unit.lessons.map((lesson) => ({
      lesson,
      status: getEffectiveStatus(lesson.id, lesson.status),
    }));
    const doneCount = resolved.filter((item) => item.status === 'completed').length;
    const totalCount = unit.lessons.length;
    const progress = totalCount > 0 ? doneCount / totalCount : 0;
    const isComplete = totalCount > 0 && doneCount === totalCount;
    const isLocked = totalCount > 0 && resolved.every((item) => item.status === 'locked');
    const nextLesson =
      resolved.find((item) => item.status === 'in_progress')?.lesson ??
      resolved.find((item) => item.status === 'available')?.lesson ??
      null;

    return {
      unit,
      doneCount,
      totalCount,
      progress,
      isComplete,
      isLocked,
      nextLesson,
    };
  });

  const activeUnitIndex = unitSummaries.findIndex((item) => !item.isComplete && !item.isLocked);
  const totalLessons = unitSummaries.reduce((sum, item) => sum + item.totalCount, 0);
  const totalCompleted = unitSummaries.reduce((sum, item) => sum + item.doneCount, 0);
  const courseProgress = totalLessons > 0 ? totalCompleted / totalLessons : 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Learning Path"
          subtitle={`${course.title} • ${course.jlptLevel}`}
          rightSlot={<Badge label="JLPT N5" tone="forest" icon="ribbon" />}
        />

        {/* Overall Course Progress */}
        <Card padding={Spacing.md} style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View style={styles.overviewText}>
              <Text style={[styles.overviewTitle, { color: colors.text }]}>Course Progress</Text>
              <Text style={[styles.overviewSub, { color: colors.textMuted }]}>
                {totalCompleted} of {totalLessons} lessons completed across {course.units.length} units
              </Text>
            </View>
            <Badge label={`${Math.round(courseProgress * 100)}%`} tone="primary" />
          </View>
          <ProgressBar
            progress={courseProgress}
            color={colors.primary}
            trackColor={colors.surfaceMuted}
            height={8}
          />
        </Card>

        {/* Unit Cards Hub */}
        <View style={styles.unitList}>
          {unitSummaries.map(({ unit, doneCount, totalCount, progress, isComplete, isLocked, nextLesson }, idx) => {
            const isActive = idx === activeUnitIndex;

            const cardColors = (() => {
              if (isActive) {
                return {
                  bg: Palette.forest,
                  title: '#FFFFFF',
                  jp: 'rgba(255,255,255,0.78)',
                  desc: 'rgba(255,255,255,0.86)',
                  bar: colors.primaryBright,
                  track: 'rgba(255,255,255,0.22)',
                  chipBg: 'rgba(255,255,255,0.16)',
                  chipText: '#FFFFFF',
                  chevronBg: 'rgba(255,255,255,0.18)',
                  chevronColor: '#FFFFFF',
                };
              }
              if (unit.accentColor === 'accent') {
                return {
                  bg: colors.surface,
                  title: colors.text,
                  jp: colors.accent,
                  desc: colors.textSecondary,
                  bar: colors.accentBright,
                  track: colors.accentSoft,
                  chipBg: colors.accentSoft,
                  chipText: colors.accent,
                  chevronBg: colors.accentSoft,
                  chevronColor: colors.accent,
                };
              }
              if (unit.accentColor === 'info') {
                return {
                  bg: colors.surface,
                  title: colors.text,
                  jp: colors.info,
                  desc: colors.textSecondary,
                  bar: colors.info,
                  track: colors.infoSoft,
                  chipBg: colors.infoSoft,
                  chipText: colors.info,
                  chevronBg: colors.infoSoft,
                  chevronColor: colors.info,
                };
              }
              return {
                bg: colors.surface,
                title: colors.text,
                jp: colors.primary,
                desc: colors.textSecondary,
                bar: colors.primary,
                track: colors.primarySoft,
                chipBg: colors.primarySoft,
                chipText: colors.primary,
                chevronBg: colors.primarySoft,
                chevronColor: colors.primary,
              };
            })();

            const statusBadge = isComplete
              ? { label: 'Done', tone: 'primary' as const, icon: 'checkmark-circle' as const }
              : isLocked
                ? { label: 'Locked', tone: 'neutral' as const, icon: 'lock-closed' as const }
                : isActive
                  ? { label: 'Current', tone: 'translucent' as const, icon: 'flame' as const }
                  : { label: `${doneCount}/${totalCount}`, tone: 'neutral' as const, icon: undefined };

            return (
              <Card
                key={unit.id}
                elevated={isActive}
                onPress={() => {
                  triggerLightImpact();
                  router.push({ pathname: '/unit/[id]', params: { id: unit.id } });
                }}
                accessibilityLabel={`Open Unit ${idx + 1}: ${unit.title}`}
                style={[
                  styles.unitCard,
                  {
                    backgroundColor: cardColors.bg,
                    borderColor: isActive ? 'transparent' : colors.border,
                    borderWidth: isActive ? 0 : 1,
                    opacity: isLocked ? 0.85 : 1,
                  },
                ]}>
                <View style={styles.unitTopRow}>
                  <View style={[styles.unitNumberPill, { backgroundColor: cardColors.chipBg }]}>
                    <Text style={[styles.unitNumberText, { color: cardColors.chipText }]}>
                      UNIT {idx + 1}
                    </Text>
                  </View>
                  <Badge
                    label={statusBadge.label}
                    tone={statusBadge.tone}
                    icon={statusBadge.icon}
                  />
                </View>

                <View style={styles.unitBodyRow}>
                  <View style={styles.unitTextCol}>
                    <Text style={[styles.unitJp, { color: cardColors.jp }]}>
                      {unit.japaneseTitle}
                    </Text>
                    <Text style={[styles.unitTitle, { color: cardColors.title }]} numberOfLines={1}>
                      {unit.title}
                    </Text>
                    <Text style={[styles.unitDesc, { color: cardColors.desc }]} numberOfLines={2}>
                      {unit.description}
                    </Text>
                  </View>

                  <View style={[styles.chevronCircle, { backgroundColor: cardColors.chevronBg }]}>
                    <Ionicons
                      name={isLocked ? 'eye-outline' : 'chevron-forward'}
                      size={18}
                      color={cardColors.chevronColor}
                    />
                  </View>
                </View>

                <View style={styles.progressSection}>
                  <ProgressBar
                    progress={progress}
                    color={cardColors.bar}
                    trackColor={cardColors.track}
                    height={8}
                  />
                  <View style={styles.metaRow}>
                    <Text style={[styles.metaText, { color: cardColors.desc }]}>
                      {doneCount}/{totalCount} lessons
                    </Text>
                    {isActive && nextLesson ? (
                      <Text style={[styles.upNextText, { color: '#FFFFFF' }]} numberOfLines={1}>
                        Up next: {nextLesson.title}
                      </Text>
                    ) : isLocked ? (
                      <Text style={[styles.metaText, { color: cardColors.desc }]}>
                        Tap to preview
                      </Text>
                    ) : isComplete ? (
                      <Text style={[styles.metaText, { color: cardColors.jp }]}>
                        Tap to review
                      </Text>
                    ) : null}
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  overviewCard: {
    gap: Spacing.sm + 2,
  },
  overviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  overviewText: {
    flex: 1,
    gap: 2,
  },
  overviewTitle: {
    ...Typography.bodyBold,
  },
  overviewSub: {
    ...Typography.caption,
  },
  unitList: {
    gap: Spacing.md,
  },
  unitCard: {
    borderRadius: Radius.xl,
    gap: Spacing.sm + 2,
  },
  unitTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  unitNumberPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  unitNumberText: {
    ...Typography.caption,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  unitBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  unitTextCol: {
    flex: 1,
    gap: 2,
  },
  unitJp: {
    ...Typography.caption,
  },
  unitTitle: {
    ...Typography.h2,
  },
  unitDesc: {
    ...Typography.label,
    fontWeight: '400',
  },
  chevronCircle: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    gap: 6,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  metaText: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  upNextText: {
    ...Typography.caption,
    flex: 1,
    textAlign: 'right',
  },
});
