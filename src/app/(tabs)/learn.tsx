import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  ProgressBar,
  ScreenHeader,
  Skeleton,
} from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import {
  prefetchCourseLevel,
  useActiveCourse,
  useCourseByLevel,
  useCourses,
} from '@/features/learning';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useAuthStore, useGamificationStore } from '@/stores';
import { JlptLevel, LessonStatus } from '@/types/learning';
import { extractErrorMessage, triggerLightImpact } from '@/utils';

const JLPT_LEVELS: ReadonlyArray<{ level: JlptLevel; label: string }> = [
  { level: 'N5', label: 'Beginner' },
  { level: 'N4', label: 'Elementary' },
  { level: 'N3', label: 'Intermediate' },
  { level: 'N2', label: 'Upper Int.' },
  { level: 'N1', label: 'Mastery' },
];

export default function LearnScreen() {
  const { colors } = useColorTheme();
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => (state.isSignedIn ? state.user.id : 'guest'));
  const [selectedLevel, setSelectedLevel] = useState<JlptLevel>('N5');
  const completedLessonIds = useGamificationStore((state) => state.completedLessonIds);

  const { data: coursesOverview } = useCourses();
  const levelQuery = useCourseByLevel(selectedLevel);

  // Only fall back to /course/active if /courses/N5 actually errors (avoids duplicate fetch).
  const isN5 = selectedLevel === 'N5';
  const activeQuery = useActiveCourse(isN5 && levelQuery.isError);
  const course = isN5 ? (levelQuery.data ?? activeQuery.data) : levelQuery.data;
  const isLoading = isN5
    ? levelQuery.isLoading || (levelQuery.isError && !levelQuery.data && activeQuery.isLoading)
    : levelQuery.isLoading;
  const error = isN5
    ? !course && levelQuery.isError && activeQuery.isError
      ? levelQuery.error
      : null
    : levelQuery.error;

  const hasCourse = Boolean(course);

  // Silently warm N4–N1 in the background after the initial course loads.
  useEffect(() => {
    if (!hasCourse) {
      return;
    }
    const timer = setTimeout(() => {
      const others: JlptLevel[] = ['N4', 'N3', 'N2', 'N1'];
      for (const lvl of others) {
        if (lvl !== selectedLevel) {
          void prefetchCourseLevel(queryClient, userId, lvl);
        }
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [hasCourse, queryClient, selectedLevel, userId]);

  const refetch = () => {
    void levelQuery.refetch();
    if (isN5 && levelQuery.isError) {
      void activeQuery.refetch();
    }
  };

  const getLevelProgress = (level: JlptLevel) => {
    const match = coursesOverview?.find((item) => item.jlptLevel === level);
    if (!match || match.totalLessons === 0) {
      return null;
    }
    return {
      completed: match.completedLessons,
      total: match.totalLessons,
    };
  };

  const getEffectiveStatus = (lessonId: string, baseStatus: LessonStatus): LessonStatus => {
    if (completedLessonIds.includes(lessonId)) {
      return 'completed';
    }
    return baseStatus;
  };

  const unitSummaries = (course?.units ?? []).map((unit) => {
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
          subtitle={course ? `${course.title} • JLPT ${selectedLevel}` : `JLPT ${selectedLevel} Path`}
          rightSlot={<Badge label={`JLPT ${selectedLevel}`} tone="forest" icon="ribbon" />}
        />

        {/* JLPT N5 → N1 Level Switcher */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.levelRow}>
          {JLPT_LEVELS.map(({ level, label }) => {
            const isSelected = selectedLevel === level;
            const stats = getLevelProgress(level);
            return (
              <Pressable
                key={level}
                onPress={() => {
                  triggerLightImpact();
                  setSelectedLevel(level);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`JLPT ${level} ${label}`}
                style={({ pressed }) => [
                  styles.levelPill,
                  {
                    backgroundColor: isSelected ? Palette.forest : colors.surface,
                    borderColor: isSelected ? Palette.forest : colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}>
                <Text
                  style={[
                    styles.levelCode,
                    { color: isSelected ? '#FFFFFF' : colors.text },
                  ]}>
                  {level}
                </Text>
                <Text
                  style={[
                    styles.levelSub,
                    { color: isSelected ? 'rgba(255,255,255,0.8)' : colors.textMuted },
                  ]}>
                  {stats ? `${stats.completed}/${stats.total}` : label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {isLoading ? (
          <View style={styles.unitList}>
            <Skeleton height={88} borderRadius={Radius.xl} />
            <Skeleton height={148} borderRadius={Radius.xl} />
            <Skeleton height={148} borderRadius={Radius.xl} />
          </View>
        ) : error ? (
          <ErrorState
            message={extractErrorMessage(error, `Could not load JLPT ${selectedLevel} units.`)}
            onRetry={refetch}
          />
        ) : !course || unitSummaries.length === 0 ? (
          <EmptyState
            title={`JLPT ${selectedLevel} is coming soon`}
            description="New units and lessons for this level are being prepared. Check back soon or keep practicing N5!"
          />
        ) : (
          <>
            {/* Overall Course Progress */}
            <Card padding={Spacing.md} style={styles.overviewCard}>
              <View style={styles.overviewTop}>
                <View style={styles.overviewText}>
                  <Text style={[styles.overviewTitle, { color: colors.text }]}>
                    {selectedLevel} Progress
                  </Text>
                  <Text style={[styles.overviewSub, { color: colors.textMuted }]}>
                    {totalCompleted} of {totalLessons} lessons completed across {course.units.length}{' '}
                    {course.units.length === 1 ? 'unit' : 'units'}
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
              {unitSummaries.map(
                ({ unit, doneCount, totalCount, progress, isComplete, isLocked, nextLesson }, idx) => {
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
                        router.push({
                          pathname: '/unit/[id]',
                          params: { id: unit.id, level: selectedLevel },
                        });
                      }}
                      accessibilityLabel={`Open ${selectedLevel} Unit ${idx + 1}: ${unit.title}`}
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
                            {selectedLevel} • UNIT {idx + 1}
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
                },
              )}
            </View>
          </>
        )}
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
  levelRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  levelPill: {
    minWidth: 74,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  levelCode: {
    ...Typography.bodyBold,
    fontSize: 15,
  },
  levelSub: {
    ...Typography.caption,
    fontSize: 10,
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
