import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReminderPicker } from '@/components/onboarding';
import { Badge, Button, Card, EmptyState, ScreenHeader } from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useDailyChallenge } from '@/features/gamification';
import { useDailyGoalProgress } from '@/features/progress';
import { useColorTheme } from '@/hooks/useColorTheme';
import {
  formatReminderTime,
  WEEKDAY_OPTIONS,
} from '@/services/notifications/reminderService';
import {
  buildTodayNotificationIds,
  useGamificationStore,
  useNotificationsStore,
  useOnboardingStore,
} from '@/stores';

interface AlertItem {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  tintBg: string;
  tintInk: string;
  route: '/(tabs)/learn' | '/(tabs)/speaking' | '/vocabulary/flashcards' | '/achievements';
}

export default function NotificationsScreen() {
  const { colors } = useColorTheme();
  const { isGoalMet, remainingXp, currentStreak } = useDailyGoalProgress();
  const dailyChallengeProgress = useGamificationStore((state) => state.dailyChallengeProgress);
  const { data: challenge } = useDailyChallenge();

  const reminders = useOnboardingStore((state) => state.reminders);
  const hydrate = useOnboardingStore((state) => state.hydrate);
  const setRemindersDraft = useOnboardingStore((state) => state.setRemindersDraft);
  const saveReminders = useOnboardingStore((state) => state.saveReminders);

  const readIds = useNotificationsStore((state) => state.readIds);
  const hydrateNotifications = useNotificationsStore((state) => state.hydrate);
  const markRead = useNotificationsStore((state) => state.markRead);
  const markAllRead = useNotificationsStore((state) => state.markAllRead);

  const [scheduledCount, setScheduledCount] = useState(0);
  const [showEditor, setShowEditor] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const refreshScheduledCount = useCallback(async () => {
    if (Platform.OS === 'web') {
      setScheduledCount(0);
      return;
    }
    try {
      const items = await Notifications.getAllScheduledNotificationsAsync();
      const ours = items.filter((item) => item.content.data?.source === 'nihongo_quest_reminder');
      setScheduledCount(ours.length);
    } catch {
      setScheduledCount(0);
    }
  }, []);

  useEffect(() => {
    void Promise.all([hydrate(), hydrateNotifications()]).then(() => refreshScheduledCount());
  }, [hydrate, hydrateNotifications, refreshScheduledCount]);

  // Build real, state-driven alerts based on the learner's live progress today
  const alerts: AlertItem[] = [];
  if (isGoalMet) {
    alerts.push({
      id: 'goal-met',
      title: 'Daily goal complete!',
      body: `You hit today's XP goal and protected your ${currentStreak}-day streak.`,
      timeLabel: 'Today',
      icon: 'checkmark-circle',
      tintBg: Palette.greenLight,
      tintInk: Palette.forest,
      route: '/achievements',
    });
  } else {
    alerts.push({
      id: 'goal-pending',
      title: `${remainingXp} XP left for today's goal`,
      body: 'One quick lesson keeps your learning streak glowing.',
      timeLabel: 'Today',
      icon: 'flame',
      tintBg: Palette.redSoft,
      tintInk: Palette.redDeep,
      route: '/(tabs)/learn',
    });
  }

  if (challenge && dailyChallengeProgress < challenge.target) {
    alerts.push({
      id: 'daily-challenge',
      title: challenge.title,
      body: `${dailyChallengeProgress}/${challenge.target} done — finish for +${challenge.xpReward} bonus XP.`,
      timeLabel: 'Today',
      icon: 'trophy',
      tintBg: Palette.yellowSoft,
      tintInk: Palette.yellowDeep,
      route: '/vocabulary/flashcards',
    });
  }

  alerts.push({
    id: 'speaking-nudge',
    title: 'Practice Speaking Out Loud',
    body: 'Try comparing your voice with native Japanese in Speaking Studio.',
    timeLabel: 'Tip',
    icon: 'mic',
    tintBg: Palette.skySoft,
    tintInk: Palette.skyInk,
    route: '/(tabs)/speaking',
  });

  const selectedDayLabels = WEEKDAY_OPTIONS.filter((opt) =>
    reminders.weekdays.includes(opt.value),
  )
    .map((opt) => opt.label.slice(0, 3))
    .join(', ');

  const unreadCount = alerts.filter((item) => !readIds.includes(item.id)).length;
  const allAlertIds = buildTodayNotificationIds({
    isGoalMet,
    hasActiveDailyChallenge: Boolean(challenge && dailyChallengeProgress < challenge.target),
  });

  const handleSaveSchedule = async () => {
    setStatusMessage(null);
    setSaving(true);
    try {
      const result = await saveReminders();
      await refreshScheduledCount();
      if (!result.success) {
        setStatusMessage(result.errorMessage ?? 'Could not update reminders.');
      } else if (reminders.enabled) {
        setStatusMessage(
          `Scheduled ${result.scheduledCount} weekly reminder${result.scheduledCount === 1 ? '' : 's'}.`,
        );
        setShowEditor(false);
      } else {
        setStatusMessage('Daily study reminders paused.');
        setShowEditor(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Notifications"
          subtitle={unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
          showBack
          rightSlot={
            unreadCount > 0 ? (
              <Pressable
                onPress={() => markAllRead(allAlertIds)}
                accessibilityRole="button"
                accessibilityLabel="Mark all notifications as read"
                style={styles.markReadBtn}>
                <Text style={[styles.markReadText, { color: colors.primary }]}>Mark read</Text>
              </Pressable>
            ) : null
          }
        />

        {/* Active Study Reminder Status Card */}
        <Card variant={reminders.enabled ? 'primarySoft' : 'warm'} style={styles.reminderCard}>
          <View style={styles.reminderTop}>
            <View style={[styles.bellCircle, { backgroundColor: colors.surface }]}>
              <Ionicons
                name={reminders.enabled ? 'notifications' : 'notifications-off-outline'}
                size={22}
                color={reminders.enabled ? colors.primary : colors.textMuted}
              />
            </View>
            <View style={styles.reminderCopy}>
              <Text style={[styles.reminderTitle, { color: colors.text }]}>
                {reminders.enabled
                  ? `Daily Reminder · ${formatReminderTime(reminders.hour, reminders.minute)}`
                  : 'Reminders are off'}
              </Text>
              <Text style={[styles.reminderSub, { color: colors.textSecondary }]}>
                {reminders.enabled
                  ? `${selectedDayLabels || 'No days selected'} (${scheduledCount} active on device)`
                  : 'Turn on a gentle reminder to protect your streak.'}
              </Text>
            </View>
            <Badge
              label={reminders.enabled ? 'On' : 'Off'}
              tone={reminders.enabled ? 'primary' : 'neutral'}
            />
          </View>

          <Button
            title={showEditor ? 'Hide Schedule' : 'Manage Reminder Time'}
            variant={reminders.enabled ? 'white' : 'primary'}
            size="sm"
            pill
            onPress={() => {
              setStatusMessage(null);
              setShowEditor((prev) => !prev);
            }}
          />

          {statusMessage ? (
            <Text style={[styles.statusText, { color: colors.primary }]}>{statusMessage}</Text>
          ) : null}
        </Card>

        {showEditor ? (
          <View style={styles.editorWrap}>
            <ReminderPicker value={reminders} onChange={setRemindersDraft} />
            <Button
              title="Save Reminder"
              variant="primary"
              pill
              fullWidth
              loading={saving}
              onPress={() => {
                void handleSaveSchedule();
              }}
            />
          </View>
        ) : null}

        {/* Alerts & Updates List */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Today&apos;s Updates</Text>

        {alerts.length > 0 ? (
          <View style={styles.alertsList}>
            {alerts.map((item) => {
              const isRead = readIds.includes(item.id);
              return (
                <Card
                  key={item.id}
                  padding={Spacing.md}
                  onPress={() => {
                    if (!isRead) {
                      markRead(item.id);
                    }
                    router.push(item.route);
                  }}
                  style={[styles.alertCard, isRead ? { opacity: 0.72 } : null]}>
                  <View style={styles.alertRow}>
                    <View style={[styles.alertIconBox, { backgroundColor: item.tintBg }]}>
                      <Ionicons name={item.icon} size={22} color={item.tintInk} />
                    </View>
                    <View style={styles.alertCopy}>
                      <View style={styles.alertTitleRow}>
                        <Text style={[styles.alertTitle, { color: colors.text }]} numberOfLines={1}>
                          {item.title}
                        </Text>
                        {!isRead ? (
                          <View style={[styles.unreadDot, { backgroundColor: colors.accentBright }]} />
                        ) : null}
                      </View>
                      <Text style={[styles.alertBody, { color: colors.textSecondary }]}>
                        {item.body}
                      </Text>
                      <Text style={[styles.alertTime, { color: colors.textMuted }]}>
                        {item.timeLabel}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </View>
                </Card>
              );
            })}
          </View>
        ) : (
          <EmptyState
            title="No notifications yet"
            description="Your study reminders and milestone updates will show up here."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  markReadBtn: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  markReadText: {
    ...Typography.caption,
  },
  reminderCard: {
    gap: Spacing.md,
  },
  reminderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  bellCircle: {
    width: 46,
    height: 46,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderCopy: {
    flex: 1,
    gap: 2,
  },
  reminderTitle: {
    ...Typography.bodyBold,
  },
  reminderSub: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  statusText: {
    ...Typography.caption,
    textAlign: 'center',
  },
  editorWrap: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: -Spacing.xs,
  },
  alertsList: {
    gap: Spacing.sm,
  },
  alertCard: {
    borderRadius: Radius.lg,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  alertIconBox: {
    width: 46,
    height: 46,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCopy: {
    flex: 1,
    gap: 2,
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  alertTitle: {
    ...Typography.bodyBold,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  alertBody: {
    ...Typography.label,
  },
  alertTime: {
    ...Typography.caption,
    fontSize: 10.5,
    fontFamily: Typography.label.fontFamily,
    marginTop: 2,
  },
});
