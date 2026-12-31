import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Card, ErrorState, ProgressBar, ScreenHeader, Skeleton } from '@/components/ui';
import { Layout, Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';
import { useActiveCourse } from '@/features/learning';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useGamificationStore } from '@/stores';
import { LessonStatus, LessonSummary } from '@/types/learning';
import { extractErrorMessage, triggerLightImpact } from '@/utils';

const LESSON_ICON: Record<LessonSummary['type'], keyof typeof Ionicons.glyphMap> = {
  kana: 'language',
  vocabulary: 'book',
  grammar: 'construct',
  listening: 'headset',
  speaking: 'mic',
  review: 'refresh',
};

const NODE_OFFSETS = [0, 36, -24, 28, -32];

export default function LearnScreen() {
  const { colors } = useColorTheme();
  const completedLessonIds = useGamificationStore((state) => state.completedLessonIds);
  const { data: course, isLoading, error, refetch } = useActiveCourse();

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.scrollContent}>
          <Skeleton height={44} width="60%" />
          <Skeleton height={116} borderRadius={Radius.xl} />
          <Skeleton height={180} borderRadius={Radius.xl} />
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

        {course.units.map((unit, unitIndex) => {
          const doneCount = unit.lessons.filter(
            (lesson) => getEffectiveStatus(lesson.id, lesson.status) === 'completed',
          ).length;
          const unitProgress = unit.lessons.length > 0 ? doneCount / unit.lessons.length : 0;

          const headerStyle = (() => {
            switch (unit.accentColor) {
              case 'accent':
                return { bg: colors.accentSoft, fg: colors.accent, bar: colors.accentBright };
              case 'info':
                return { bg: colors.infoSoft, fg: colors.info, bar: colors.info };
              default:
                return { bg: '#245C46', fg: '#FFFFFF', bar: colors.primaryBright };
            }
          })();

          const isDarkBanner = unit.accentColor === 'primary';

          return (
            <View key={unit.id} style={styles.unitSection}>
              <Card
                elevated={isDarkBanner}
                style={[styles.unitBanner, { backgroundColor: headerStyle.bg }]}>
                <View style={styles.unitHeaderTop}>
                  <View style={styles.unitTitleCol}>
                    <Text
                      style={[
                        styles.unitJp,
                        { color: isDarkBanner ? 'rgba(255,255,255,0.78)' : headerStyle.fg },
                      ]}>
                      {unit.japaneseTitle}
                    </Text>
                    <Text
                      style={[
                        styles.unitTitle,
                        { color: isDarkBanner ? '#FFFFFF' : colors.text },
                      ]}>
                      {unit.title}
                    </Text>
                  </View>
                  <Badge
                    label={`${doneCount}/${unit.lessons.length}`}
                    tone={isDarkBanner ? 'translucent' : unit.accentColor === 'accent' ? 'accent' : 'info'}
                  />
                </View>
                <Text
                  style={[
                    styles.unitDesc,
                    { color: isDarkBanner ? 'rgba(255,255,255,0.85)' : colors.textSecondary },
                  ]}>
                  {unit.description}
                </Text>
                <ProgressBar
                  progress={unitProgress}
                  color={headerStyle.bar}
                  trackColor={isDarkBanner ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)'}
                  height={8}
                />
              </Card>

              {/* Winding connected adventure trail */}
              <View style={styles.trailContainer}>
                {unit.lessons.map((lesson, idx) => {
                  const status = getEffectiveStatus(lesson.id, lesson.status);
                  const isLocked = status === 'locked';
                  const isCompleted = status === 'completed';
                  const isCurrent = status === 'in_progress' || (unitIndex === 0 && idx === 1 && !isCompleted);
                  const offsetX = NODE_OFFSETS[(unitIndex * 2 + idx) % NODE_OFFSETS.length];
                  const isLast = idx === unit.lessons.length - 1;

                  const circleBg = isLocked
                    ? colors.surfaceMuted
                    : isCompleted
                      ? colors.primary
                      : isCurrent
                        ? colors.primaryBright
                        : colors.surface;
                  const circleIcon = isLocked
                    ? colors.textMuted
                    : isCompleted
                      ? '#FFFFFF'
                      : isCurrent
                        ? '#13261C'
                        : colors.primary;

                  return (
                    <View key={lesson.id} style={styles.nodeWrapper}>
                      {!isLast ? (
                        <View
                          style={[
                            styles.connectorLine,
                            {
                              backgroundColor: isCompleted ? colors.primaryBright : colors.borderStrong,
                            },
                          ]}
                        />
                      ) : null}

                      <View style={[styles.nodeRow, { transform: [{ translateX: offsetX * 0.35 }] }]}>
                        <Pressable
                          disabled={isLocked}
                          onPress={() => {
                            triggerLightImpact();
                            router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } });
                          }}
                          accessibilityRole="button"
                          accessibilityLabel={`${lesson.title}, ${status.replace('_', ' ')}`}
                          style={({ pressed }) => [
                            styles.nodeCircleOuter,
                            isCurrent ? { borderColor: 'rgba(88, 204, 120, 0.35)', borderWidth: 6 } : null,
                            { opacity: pressed ? 0.85 : 1 },
                          ]}>
                          <View
                            style={[
                              styles.nodeCircle,
                              !isLocked ? Shadows.card : null,
                              {
                                backgroundColor: circleBg,
                                borderColor: isLocked ? 'transparent' : colors.border,
                                borderWidth: status === 'available' ? 1.5 : 0,
                              },
                            ]}>
                            <Ionicons
                              name={
                                isLocked
                                  ? 'lock-closed'
                                  : isCompleted
                                    ? 'checkmark'
                                    : LESSON_ICON[lesson.type]
                              }
                              size={26}
                              color={circleIcon}
                            />
                          </View>
                        </Pressable>

                        <Pressable
                          disabled={isLocked}
                          onPress={() => {
                            triggerLightImpact();
                            router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } });
                          }}
                          style={[
                            styles.nodeLabelCard,
                            Shadows.soft,
                            {
                              backgroundColor: colors.surface,
                              borderColor: isCurrent ? colors.primaryBright : colors.border,
                              borderWidth: isCurrent ? 1.5 : 1,
                              opacity: isLocked ? 0.65 : 1,
                            },
                          ]}>
                          <View style={styles.nodeTextTop}>
                            <Text style={[styles.nodeTitle, { color: colors.text }]} numberOfLines={1}>
                              {lesson.title}
                            </Text>
                            {isCurrent ? (
                              <View style={[styles.startPill, { backgroundColor: colors.primary }]}>
                                <Text style={styles.startPillText}>START</Text>
                              </View>
                            ) : isCompleted ? (
                              <Badge label="Done" tone="primary" />
                            ) : null}
                          </View>
                          <Text style={[styles.nodeSub, { color: colors.textMuted }]} numberOfLines={1}>
                            {lesson.japanesePreview} • {lesson.estimatedMinutes} min • +{lesson.xpReward} XP
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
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
    gap: Spacing.xl,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  unitSection: {
    gap: Spacing.md,
  },
  unitBanner: {
    gap: Spacing.xs + 2,
    borderRadius: Radius.xl,
  },
  unitHeaderTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  unitTitleCol: {
    flex: 1,
  },
  unitJp: {
    ...Typography.caption,
  },
  unitTitle: {
    ...Typography.h2,
  },
  unitDesc: {
    ...Typography.label,
    marginBottom: 4,
  },
  trailContainer: {
    paddingLeft: Spacing.xs,
    gap: Spacing.sm,
  },
  nodeWrapper: {
    position: 'relative',
    paddingVertical: Spacing.xs,
  },
  connectorLine: {
    position: 'absolute',
    left: 34,
    top: 64,
    bottom: -24,
    width: 3,
    borderRadius: 2,
    zIndex: 0,
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    zIndex: 1,
  },
  nodeCircleOuter: {
    borderRadius: Radius.pill,
    padding: 0,
  },
  nodeCircle: {
    width: 62,
    height: 62,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeLabelCard: {
    flex: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 3,
    gap: 2,
  },
  nodeTextTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  nodeTitle: {
    ...Typography.bodyBold,
    flex: 1,
  },
  nodeSub: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  startPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  startPillText: {
    ...Typography.caption,
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});
