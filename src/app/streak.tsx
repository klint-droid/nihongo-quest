import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  Card,
  ProgressBar,
  ScreenHeader,
  StreakFlame,
} from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useDailyGoalProgress, useWeeklyActivity } from '@/features/progress';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useGamificationStore } from '@/stores';

const MILESTONES = [3, 7, 14, 30, 60, 100, 365] as const;

function getNextMilestone(currentStreak: number): number {
  return MILESTONES.find((m) => m > currentStreak) ?? currentStreak + 30;
}

export default function StreakScreen() {
  const { colors, isDark } = useColorTheme();
  const { todayXp, currentStreak } = useDailyGoalProgress();
  const bestStreakRaw = useGamificationStore((state) => state.bestStreak);
  const weekDays = useWeeklyActivity();

  const isLit = todayXp > 0;
  const bestStreak = Math.max(bestStreakRaw ?? 0, currentStreak);
  const nextMilestone = getNextMilestone(currentStreak);
  const milestoneRatio = Math.min(1, currentStreak / Math.max(1, nextMilestone));
  const daysRemaining = Math.max(0, nextMilestone - currentStreak);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Your Streak"
          subtitle={isLit ? 'Flame is lit today!' : 'Earn any XP today to light it'}
          showBack
        />

        {/* Hero Flame Card */}
        <Card
          padding={Spacing.xl}
          style={[
            styles.heroCard,
            {
              backgroundColor: isLit
                ? isDark
                  ? '#2A1B14'
                  : '#FFF5EE'
                : colors.surfaceWarm,
              borderColor: isLit ? 'rgba(255, 107, 44, 0.35)' : colors.border,
            },
          ]}>
          <StreakFlame lit={isLit} size={56} />
          <Text style={[styles.streakHeroCount, { color: colors.text }]}>
            {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </Text>
          <Badge
            label={isLit ? 'Active Today' : 'Unlit Today'}
            tone={isLit ? 'accent' : 'neutral'}
            icon={isLit ? 'flame' : 'time-outline'}
          />
          <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
            {isLit
              ? `Awesome work! You've earned ${todayXp} XP today and kept your flame burning.`
              : 'Even one flashcard, quiz, or lesson lights up your streak flame for today.'}
          </Text>
        </Card>

        {/* Current vs Best Stats */}
        <View style={styles.statsRow}>
          <Card padding={Spacing.md} style={styles.statCard}>
            <Text style={[styles.statValue, { color: isLit ? '#FF6B2C' : colors.text }]}>
              {currentStreak}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Current Streak</Text>
          </Card>
          <Card padding={Spacing.md} style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{bestStreak}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Best Streak</Text>
          </Card>
        </View>

        {/* 7-Day Flame Strip */}
        <Card padding={Spacing.lg} style={styles.weekCard}>
          <View style={styles.weekHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>This Week</Text>
            <Text style={[styles.weekSub, { color: colors.textMuted }]}>Mon – Sun</Text>
          </View>
          <View style={styles.daysRow}>
            {weekDays.map((day) => {
              const active = day.xp > 0;
              return (
                <View key={day.date} style={styles.dayCol}>
                  <View
                    style={[
                      styles.dayCircle,
                      {
                        backgroundColor: active
                          ? isDark
                            ? '#3B2117'
                            : '#FFEADF'
                          : colors.surfaceMuted,
                        borderColor: day.isToday
                          ? active
                            ? '#FF6B2C'
                            : colors.borderStrong
                          : 'transparent',
                      },
                    ]}>
                    <Ionicons
                      name="flame"
                      size={18}
                      color={active ? '#FF6B2C' : colors.textMuted}
                    />
                  </View>
                  <Text
                    style={[
                      styles.dayLabel,
                      {
                        color: day.isToday ? colors.text : colors.textMuted,
                        fontWeight: day.isToday ? '800' : '600',
                      },
                    ]}>
                    {day.day}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Next Streak Milestone */}
        <Card padding={Spacing.lg} style={styles.milestoneCard}>
          <View style={styles.weekHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Next Milestone: {nextMilestone} Days
            </Text>
            <Badge label={`${daysRemaining} to go`} tone="highlight" icon="trophy" />
          </View>
          <ProgressBar
            progress={milestoneRatio}
            color={isLit ? '#FF6B2C' : Palette.green}
            height={12}
            accessibilityLabel="Streak milestone progress"
          />
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title={isLit ? 'Keep Learning' : "Light Today's Flame"}
            variant="primary"
            pill
            fullWidth
            leftIcon={isLit ? 'arrow-forward' : 'flame'}
            onPress={() => router.push('/(tabs)/learn')}
          />
          <Button
            title="View Achievements"
            variant="outline"
            pill
            fullWidth
            leftIcon="trophy-outline"
            onPress={() => router.push('/achievements')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: Layout.screenPadding,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  heroCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1.5,
  },
  streakHeroCount: {
    ...Typography.display,
    fontSize: 36,
    lineHeight: 44,
  },
  heroSub: {
    ...Typography.label,
    fontWeight: '400',
    textAlign: 'center',
    maxWidth: 300,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    ...Typography.display,
    fontSize: 30,
  },
  statLabel: {
    ...Typography.caption,
  },
  weekCard: {
    gap: Spacing.md,
  },
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  weekSub: {
    ...Typography.caption,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayCol: {
    alignItems: 'center',
    gap: 6,
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    ...Typography.caption,
    fontSize: 11,
  },
  milestoneCard: {
    gap: Spacing.md,
  },
  actions: {
    gap: Spacing.sm,
  },
});
