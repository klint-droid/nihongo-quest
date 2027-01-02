import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  Card,
  ErrorState,
  ProgressBar,
  Skeleton,
  StreakFlame,
  WeeklyActivityChart,
} from '@/components/ui';
import { Layout, Palette, Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';
import { useDailyChallenge } from '@/features/gamification';
import { useRecommendedLessons } from '@/features/learning';
import { DailyGoalCard, useDailyGoalProgress, useWeeklyActivity } from '@/features/progress';
import { useColorTheme } from '@/hooks/useColorTheme';
import {
  buildTodayNotificationIds,
  useAuthStore,
  useGamificationStore,
  useNotificationsStore,
} from '@/stores';
import { extractErrorMessage, formatXp, getTimeGreeting } from '@/utils';

export default function HomeScreen() {
  const { colors } = useColorTheme();
  const user = useAuthStore((state) => state.user);
  const dailyChallengeProgress = useGamificationStore((state) => state.dailyChallengeProgress);
  const readIds = useNotificationsStore((state) => state.readIds);
  const hydrateNotifications = useNotificationsStore((state) => state.hydrate);
  const { totalXp, currentStreak, todayXp, dailyXpTarget, ratio, percent, isGoalMet } =
    useDailyGoalProgress();

  const [streakReplayKey, setStreakReplayKey] = useState(0);

  useEffect(() => {
    void hydrateNotifications();
  }, [hydrateNotifications]);

  useFocusEffect(
    useCallback(() => {
      setStreakReplayKey((prev) => prev + 1);
    }, []),
  );

  const {
    data: recommended,
    isLoading: loadingLessons,
    error: lessonsError,
    refetch: refetchLessons,
  } = useRecommendedLessons();
  const { data: challenge } = useDailyChallenge();

  const greeting = getTimeGreeting();
  const continueLesson =
    recommended?.find((lesson) => lesson.status === 'in_progress') ?? recommended?.[0];
  const weeklyData = useWeeklyActivity();
  const todayAlertIds = buildTodayNotificationIds({
    isGoalMet,
    hasActiveDailyChallenge: Boolean(challenge && dailyChallengeProgress < challenge.target),
  });
  const hasUnreadNotifications = todayAlertIds.some((id) => !readIds.includes(id));

  if (loadingLessons) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.scrollContent}>
          <Skeleton height={48} width="65%" borderRadius={Radius.lg} />
          <Skeleton height={64} borderRadius={Radius.pill} />
          <View style={styles.bentoRow}>
            <Skeleton height={188} style={styles.bentoCol} borderRadius={Radius.xl} />
            <Skeleton height={188} style={styles.bentoCol} borderRadius={Radius.xl} />
          </View>
          <Skeleton height={190} borderRadius={Radius.xl} />
        </View>
      </SafeAreaView>
    );
  }

  if (lessonsError) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ErrorState
          message={extractErrorMessage(lessonsError)}
          onRetry={() => {
            void refetchLessons();
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Top bar: Avatar + circular icon actions (reference-inspired) */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={[
              styles.avatarButton,
              Shadows.soft,
              { backgroundColor: colors.highlightSoft, borderColor: colors.surface },
            ]}>
            <Text style={styles.avatarEmoji}>{user.avatarEmoji}</Text>
          </Pressable>

          <View style={styles.topActions}>
            <View style={[styles.xpPill, Shadows.soft, { backgroundColor: colors.surface }]}>
              <Ionicons name="star" size={14} color={colors.highlightStrong} />
              <Text style={[styles.xpPillText, { color: colors.text }]}>{formatXp(totalXp)}</Text>
            </View>
            <Pressable
              onPress={() => router.push('/notifications')}
              accessibilityRole="button"
              accessibilityLabel="Open notifications"
              style={[styles.circleIconBtn, Shadows.soft, { backgroundColor: colors.surface }]}>
              <Ionicons name="notifications-outline" size={20} color={colors.text} />
              {hasUnreadNotifications ? (
                <View style={[styles.bellDot, { backgroundColor: colors.accentBright }]} />
              ) : null}
            </Pressable>
          </View>
        </View>

        {/* Personalized greeting */}
        <View style={styles.greetingBlock}>
          <View style={styles.greetingTopRow}>
            <Text style={[styles.jpGreeting, { color: colors.accentBright }]}>
              {greeting.japanese}
            </Text>
            <Badge label={user.levelTitle} tone="primary" />
          </View>
          <Text style={[styles.welcomeHeading, { color: colors.text }]} numberOfLines={1}>
            {greeting.english}, {user.displayName.split(' ')[0]}
          </Text>
        </View>

        {/* Streak Tracker capsule banner */}
        <Card
          onPress={() => router.push('/streak')}
          padding={Spacing.md}
          accessibilityLabel={`Streak tracker: ${currentStreak} days, ${todayXp > 0 ? 'active today' : 'not yet lit today'}`}
          style={styles.streakBanner}>
          <View style={styles.streakRow}>
            <StreakFlame lit={todayXp > 0} size={24} replayKey={streakReplayKey} />
            <View style={styles.streakTextCol}>
              <Text style={[styles.streakLabel, { color: colors.textMuted }]}>Streak tracker</Text>
              <Text style={[styles.streakTitle, { color: colors.text }]}>
                {todayXp > 0
                  ? `${currentStreak}-day learning streak!`
                  : currentStreak > 0
                    ? `${currentStreak}-day streak • Practice today`
                    : 'Start your streak today!'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </View>
        </Card>

        {/* 2-Column Bento Row: Forest Hero Continue Card + Daily Goal Companion Card */}
        <View style={styles.bentoRow}>
          {continueLesson ? (
            <Card
              variant="forest"
              padding={Spacing.lg}
              onPress={() =>
                router.push({ pathname: '/lesson/[id]', params: { id: continueLesson.id } })
              }
              accessibilityLabel={`Continue learning: ${continueLesson.title}`}
              style={[styles.bentoCol, styles.heroBento]}>
              {/* Subtle organic circle motif */}
              <View style={styles.heroDecorCircle} pointerEvents="none" />
              <Badge label="N5 Beginner" tone="translucent" />
              <View style={styles.heroCopy}>
                <Text style={styles.heroJp}>{continueLesson.japanesePreview}</Text>
                <Text style={styles.heroTitle} numberOfLines={2}>
                  {continueLesson.title}
                </Text>
              </View>
              <Button
                title="Continue"
                variant="white"
                size="sm"
                pill
                onPress={() =>
                  router.push({ pathname: '/lesson/[id]', params: { id: continueLesson.id } })
                }
              />
            </Card>
          ) : null}

          <DailyGoalCard
            todayXp={todayXp}
            dailyXpTarget={dailyXpTarget}
            ratio={ratio}
            percent={percent}
            isGoalMet={isGoalMet}
          />
        </View>

        {/* Weekly Activity Capsule Chart Card */}
        <Card padding={Spacing.lg} style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Weekly Progress</Text>
              <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>
                XP earned over the last 7 days
              </Text>
            </View>
            <Badge label="This Week" tone="neutral" />
          </View>
          <WeeklyActivityChart data={weeklyData} height={96} />
        </Card>

        {/* Daily Challenge banner */}
        {challenge ? (
          <Card
            variant="highlightSoft"
            elevated={false}
            onPress={() => router.push(challenge.route)}
            accessibilityLabel={`Daily challenge: ${challenge.title}`}
            style={styles.challengeCard}>
            <View style={styles.challengeTopRow}>
              <View style={[styles.challengeIcon, { backgroundColor: colors.surface }]}>
                <Ionicons name="trophy" size={18} color={colors.highlightText} />
              </View>
              <View style={styles.challengeTextCol}>
                <Text style={[styles.challengeTitle, { color: colors.text }]}>
                  {challenge.title}
                </Text>
                <Text style={[styles.challengeDesc, { color: colors.textSecondary }]}>
                  {challenge.description}
                </Text>
              </View>
              <Badge label={`+${challenge.xpReward} XP`} tone="forest" />
            </View>
            <ProgressBar
              progress={dailyChallengeProgress / challenge.target}
              color={colors.highlightStrong}
              trackColor="rgba(255,255,255,0.75)"
              height={8}
            />
            <Text style={[styles.challengeMeta, { color: colors.highlightText }]}>
              {dailyChallengeProgress} of {challenge.target} completed today
            </Text>
          </Card>
        ) : null}

        {/* Recommended Practice & Lessons */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recommended Lessons</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/learn')}
            accessibilityRole="button"
            hitSlop={8}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </Pressable>
        </View>

        <View style={styles.recommendedList}>
          {(recommended ?? []).map((lesson, idx) => {
            const tileColors = [
              { bg: colors.infoSoft, fg: colors.info },
              { bg: colors.peachSoft, fg: colors.peach },
              { bg: colors.writingSoft, fg: colors.writing },
            ][idx % 3];

            return (
              <Card
                key={lesson.id}
                padding={Spacing.md}
                onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
                style={styles.lessonRowCard}>
                <View style={styles.lessonRow}>
                  <View style={[styles.lessonIconBox, { backgroundColor: tileColors.bg }]}>
                    <Text style={[styles.lessonJpIcon, { color: tileColors.fg }]}>
                      {lesson.japanesePreview.slice(0, 2)}
                    </Text>
                  </View>
                  <View style={styles.lessonInfo}>
                    <Text style={[styles.lessonTitle, { color: colors.text }]} numberOfLines={1}>
                      {lesson.title}
                    </Text>
                    <Text style={[styles.lessonMeta, { color: colors.textMuted }]} numberOfLines={1}>
                      {lesson.estimatedMinutes} min • +{lesson.xpReward} XP
                    </Text>
                  </View>
                  <View style={[styles.startChip, { backgroundColor: colors.primarySoft }]}>
                    <Text style={[styles.startChipText, { color: colors.primary }]}>Start</Text>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarButton: {
    width: 46,
    height: 46,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 22,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    height: 42,
    borderRadius: Radius.pill,
  },
  xpPillText: {
    ...Typography.label,
    fontFamily: Typography.bodyBold.fontFamily,
  },
  circleIconBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  greetingBlock: {
    gap: 2,
  },
  greetingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  jpGreeting: {
    ...Typography.label,
    fontFamily: Typography.bodyBold.fontFamily,
  },
  welcomeHeading: {
    ...Typography.display,
    fontSize: 28,
    lineHeight: 34,
  },
  streakBanner: {
    borderRadius: Radius.pill,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  streakIconWrap: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakTextCol: {
    flex: 1,
  },
  streakLabel: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  streakTitle: {
    ...Typography.bodyBold,
    fontSize: 16,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  bentoCol: {
    flex: 1,
  },
  heroBento: {
    minHeight: 204,
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
  },
  heroDecorCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(88, 204, 120, 0.22)',
    top: -36,
    right: -36,
  },
  heroCopy: {
    gap: 2,
    marginVertical: Spacing.sm,
  },
  heroJp: {
    ...Typography.caption,
    color: 'rgba(255, 255, 255, 0.82)',
  },
  heroTitle: {
    ...Typography.h2,
    color: '#FFFFFF',
    lineHeight: 25,
  },
  goalBento: {
    minHeight: 204,
    justifyContent: 'space-between',
  },
  goalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  goalPct: {
    ...Typography.caption,
    fontSize: 13,
  },
  goalMascotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
  },
  goalBottom: {
    gap: Spacing.xs + 2,
  },
  goalNumbers: {
    ...Typography.h3,
    textAlign: 'center',
  },
  goalTarget: {
    ...Typography.label,
  },
  chartCard: {
    gap: Spacing.md,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  cardTitle: {
    ...Typography.h3,
  },
  cardSubtitle: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
    marginTop: 1,
  },
  challengeCard: {
    gap: Spacing.sm,
  },
  challengeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  challengeIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeTextCol: {
    flex: 1,
    gap: 1,
  },
  challengeTitle: {
    ...Typography.bodyBold,
  },
  challengeDesc: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  challengeMeta: {
    ...Typography.caption,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  seeAll: {
    ...Typography.label,
    fontFamily: Typography.bodyBold.fontFamily,
  },
  recommendedList: {
    gap: Spacing.sm,
  },
  lessonRowCard: {
    borderRadius: Radius.lg,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  lessonIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonJpIcon: {
    ...Typography.bodyBold,
  },
  lessonInfo: {
    flex: 1,
    gap: 1,
  },
  lessonTitle: {
    ...Typography.bodyBold,
  },
  lessonMeta: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  startChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  startChipText: {
    ...Typography.caption,
  },
});
