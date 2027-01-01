import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AboutModal,
  Badge,
  Button,
  Card,
  Input,
  ScreenHeader,
  WeeklyActivityChart,
} from '@/components/ui';
import { DAILY_GOAL_OPTIONS } from '@/constants/config';
import { Layout, Palette, Radius, Shadows, Spacing, TouchTarget, Typography } from '@/constants/designSystem';
import { useAchievements } from '@/features/gamification';
import { useProfileSummary } from '@/features/profile';
import { useWeeklyActivity } from '@/features/progress';
import { useColorTheme } from '@/hooks/useColorTheme';
import { authApi } from '@/services/api/authApi';
import { useAuthStore, useGamificationStore } from '@/stores';
import { formatStreak, formatXp } from '@/utils';

const AVATAR_CHOICES = ['🦊', '🐱', '🐼', '🐰', '🐸', '🦉', '🐻', '🐧'] as const;

export default function ProfileScreen() {
  const { colors } = useColorTheme();
  const { user, totalXp, currentStreak, bestStreak, lessonsCompleted, wordsLearned } =
    useProfileSummary();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const setUserProfile = useAuthStore((state) => state.setUserProfile);
  const signOut = useAuthStore((state) => state.signOut);
  const setDailyXpTarget = useGamificationStore((state) => state.setDailyXpTarget);
  const { data: achievements } = useAchievements();

  const [editOpen, setEditOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [draftName, setDraftName] = useState(user.displayName);
  const [draftAvatar, setDraftAvatar] = useState(user.avatarEmoji);
  const [draftGoalMinutes, setDraftGoalMinutes] = useState(user.dailyGoalMinutes);
  const [savingProfile, setSavingProfile] = useState(false);

  const openEditor = () => {
    setDraftName(user.displayName);
    setDraftAvatar(user.avatarEmoji);
    setDraftGoalMinutes(user.dailyGoalMinutes);
    setEditOpen(true);
  };

  const handleSaveProfile = async () => {
    const cleanedName = draftName.trim();
    if (cleanedName.length < 2) {
      return;
    }
    const goalOption =
      DAILY_GOAL_OPTIONS.find((item) => item.minutes === draftGoalMinutes) ?? DAILY_GOAL_OPTIONS[1];
    setSavingProfile(true);
    try {
      if (isSignedIn) {
        const updated = await authApi.updateProfile({
          displayName: cleanedName,
          avatarEmoji: draftAvatar,
          dailyGoalMinutes: goalOption.minutes,
          dailyXpTarget: goalOption.xpTarget,
        });
        setUserProfile(updated);
      } else {
        setUserProfile({
          displayName: cleanedName,
          avatarEmoji: draftAvatar,
          dailyGoalMinutes: goalOption.minutes,
          dailyXpTarget: goalOption.xpTarget,
        });
      }
      setDailyXpTarget(goalOption.xpTarget);
      setEditOpen(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const unlockedCount = achievements?.filter((item) => item.unlocked).length ?? 0;
  const weeklyData = useWeeklyActivity();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Profile"
          rightSlot={
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => setAboutOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="About Nihongo Quest"
                style={[
                  styles.settingsIconBtn,
                  Shadows.soft,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Ionicons name="information-circle-outline" size={22} color={colors.text} />
              </Pressable>
              <Pressable
                onPress={() => router.push('/settings')}
                accessibilityRole="button"
                accessibilityLabel="Open settings"
                style={[
                  styles.settingsIconBtn,
                  Shadows.soft,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Ionicons name="settings-outline" size={20} color={colors.text} />
              </Pressable>
            </View>
          }
        />

        {/* Profile Identity Card */}
        <Card onPress={openEditor} accessibilityLabel="Edit profile" style={styles.identityCard}>
          <View style={[styles.avatarLarge, { backgroundColor: colors.highlightSoft }]}>
            <Text style={styles.avatarEmoji}>{user.avatarEmoji}</Text>
          </View>
          <View style={styles.identityText}>
            <Text style={[styles.displayName, { color: colors.text }]}>{user.displayName}</Text>
            <Text style={[styles.handle, { color: colors.textMuted }]}>@{user.username}</Text>
            <Badge label={user.levelTitle} tone="primary" icon="leaf" style={styles.levelBadge} />
          </View>
          <View style={[styles.editChip, { backgroundColor: colors.surfaceWarm }]}>
            <Ionicons name="pencil" size={16} color={colors.primary} />
          </View>
        </Card>

        {/* Pastel 2x2 Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statTile, { backgroundColor: Palette.yellowSoft }]}>
            <Ionicons name="star" size={20} color={Palette.yellowDeep} />
            <Text style={[styles.statValue, { color: Palette.ink }]}>{formatXp(totalXp)}</Text>
            <Text style={[styles.statLabel, { color: Palette.inkSecondary }]}>Total XP</Text>
          </View>
          <View style={[styles.statTile, { backgroundColor: Palette.redSoft }]}>
            <Ionicons name="flame" size={20} color={Palette.redDeep} />
            <Text style={[styles.statValue, { color: Palette.ink }]}>
              {formatStreak(currentStreak)}
            </Text>
            <Text style={[styles.statLabel, { color: Palette.inkSecondary }]}>
              Best: {bestStreak}d
            </Text>
          </View>
          <View style={[styles.statTile, { backgroundColor: Palette.greenLight }]}>
            <Ionicons name="book" size={20} color={Palette.forest} />
            <Text style={[styles.statValue, { color: Palette.ink }]}>{lessonsCompleted}</Text>
            <Text style={[styles.statLabel, { color: Palette.inkSecondary }]}>Lessons Done</Text>
          </View>
          <View style={[styles.statTile, { backgroundColor: Palette.skySoft }]}>
            <Ionicons name="language" size={20} color={Palette.skyInk} />
            <Text style={[styles.statValue, { color: Palette.ink }]}>{wordsLearned}</Text>
            <Text style={[styles.statLabel, { color: Palette.inkSecondary }]}>Words Learned</Text>
          </View>
        </View>

        {/* Learning History Chart */}
        <Card padding={Spacing.lg} style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Learning History</Text>
            <Badge label="7 Days" tone="neutral" />
          </View>
          <WeeklyActivityChart data={weeklyData} height={82} />
        </Card>

        {/* Account & Progress Menu */}
        <View style={styles.menuList}>
          <Card
            onPress={() => router.push('/achievements')}
            accessibilityLabel="View achievements"
            padding={Spacing.md}>
            <View style={styles.menuRow}>
              <View style={[styles.menuIcon, { backgroundColor: Palette.yellowSoft }]}>
                <Ionicons name="trophy" size={20} color={Palette.yellowDeep} />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>Achievements</Text>
                <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                  {unlockedCount} of {achievements?.length ?? 5} badges earned
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            onPress={() => router.push('/settings')}
            accessibilityLabel="Application settings"
            padding={Spacing.md}>
            <View style={styles.menuRow}>
              <View style={[styles.menuIcon, { backgroundColor: Palette.skySoft }]}>
                <Ionicons name="options" size={20} color={Palette.skyInk} />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>Settings</Text>
                <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                  Audio, romaji &amp; offline options
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            onPress={() => router.push('/(auth)/onboarding')}
            accessibilityLabel="Learning goal setup"
            padding={Spacing.md}>
            <View style={styles.menuRow}>
              <View style={[styles.menuIcon, { backgroundColor: Palette.greenLight }]}>
                <Ionicons name="compass" size={20} color={Palette.forest} />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>Daily Goal Setup</Text>
                <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                  {user.dailyGoalMinutes} min / day
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            onPress={() => {
              if (!isSignedIn) {
                router.push('/(auth)/login');
                return;
              }
              Alert.alert('Log Out', 'Are you sure you want to log out of Nihongo Quest?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Log Out',
                  style: 'destructive',
                  onPress: () => {
                    void (async () => {
                      await signOut();
                      if (router.canDismiss()) {
                        router.dismissAll();
                      }
                      router.replace('/(auth)/login');
                    })();
                  },
                },
              ]);
            }}
            accessibilityLabel={isSignedIn ? 'Log out' : 'Sign in or register'}
            padding={Spacing.md}>
            <View style={styles.menuRow}>
              <View style={[styles.menuIcon, { backgroundColor: Palette.redSoft }]}>
                <Ionicons
                  name={isSignedIn ? 'log-out-outline' : 'log-in-outline'}
                  size={20}
                  color={Palette.redDeep}
                />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  {isSignedIn ? 'Log Out' : 'Sign In / Register'}
                </Text>
                <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                  {isSignedIn
                    ? `Signed in as ${user.email}`
                    : 'Sync your progress across devices'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </Card>
        </View>
      </ScrollView>

      <AboutModal visible={aboutOpen} onClose={() => setAboutOpen(false)} />

      {/* Edit Profile Modal */}
      <Modal
        visible={editOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Edit Profile</Text>
              <Pressable onPress={() => setEditOpen(false)} accessibilityLabel="Close edit profile">
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <Text style={[styles.menuSub, { color: colors.textMuted }]}>CHOOSE AVATAR</Text>
            <View style={styles.avatarGrid}>
              {AVATAR_CHOICES.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => setDraftAvatar(emoji)}
                  style={[
                    styles.avatarChoice,
                    {
                      backgroundColor:
                        draftAvatar === emoji ? colors.primarySoft : colors.surfaceWarm,
                      borderColor: draftAvatar === emoji ? colors.primaryBright : 'transparent',
                    },
                  ]}>
                  <Text style={styles.avatarChoiceEmoji}>{emoji}</Text>
                </Pressable>
              ))}
            </View>

            <Input
              label="Display Name"
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Your name"
            />

            <Text style={[styles.menuSub, { color: colors.textMuted }]}>DAILY GOAL</Text>
            <View style={styles.goalGrid}>
              {DAILY_GOAL_OPTIONS.map((goal) => {
                const active = draftGoalMinutes === goal.minutes;
                return (
                  <Pressable
                    key={goal.minutes}
                    onPress={() => setDraftGoalMinutes(goal.minutes)}
                    style={[
                      styles.goalPill,
                      {
                        backgroundColor: active ? colors.primary : colors.surfaceWarm,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.goalPillText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}>
                      {goal.minutes}m
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Button
              title="Save Changes"
              variant="primary"
              pill
              fullWidth
              loading={savingProfile}
              onPress={() => {
                void handleSaveProfile();
              }}
            />
          </Card>
        </View>
      </Modal>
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
  settingsIconBtn: {
    width: TouchTarget.iconButton,
    height: TouchTarget.iconButton,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  avatarLarge: {
    width: 74,
    height: 74,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 36,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  displayName: {
    ...Typography.h1,
  },
  handle: {
    ...Typography.label,
  },
  levelBadge: {
    marginTop: 6,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm + 2,
  },
  statTile: {
    flexBasis: '48%',
    flexGrow: 1,
    borderRadius: Radius.xl,
    gap: 3,
    padding: Spacing.md + 2,
  },
  statValue: {
    ...Typography.h2,
    marginTop: 2,
  },
  statLabel: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  chartCard: {
    gap: Spacing.md,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...Typography.h3,
  },
  menuList: {
    gap: Spacing.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
    gap: 1,
  },
  menuTitle: {
    ...Typography.bodyBold,
  },
  menuSub: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  editChip: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  avatarChoice: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarChoiceEmoji: {
    fontSize: 24,
  },
  goalGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  goalPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    alignItems: 'center',
  },
  goalPillText: {
    ...Typography.caption,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
});
