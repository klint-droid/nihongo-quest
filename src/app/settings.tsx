import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReminderPicker } from '@/components/onboarding';
import { AboutModal, Button, Card, ScreenHeader } from '@/components/ui';
import { Layout, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { useAuthStore, useOnboardingStore, useSettingsStore } from '@/stores';

interface SettingToggleRowProps {
  title: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}

function SettingToggleRow({ title, description, value, onToggle }: SettingToggleRowProps) {
  const { colors } = useColorTheme();

  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleText}>
        <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.surfaceMuted, true: colors.primaryBright }}
        thumbColor={colors.surface}
        accessibilityLabel={title}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const { colors } = useColorTheme();
  const settings = useSettingsStore();
  const queryClient = useQueryClient();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const signOut = useAuthStore((state) => state.signOut);
  const deleteAccount = useAuthStore((state) => state.deleteAccount);
  const reminders = useOnboardingStore((state) => state.reminders);
  const hydrate = useOnboardingStore((state) => state.hydrate);
  const setRemindersDraft = useOnboardingStore((state) => state.setRemindersDraft);
  const saveReminders = useOnboardingStore((state) => state.saveReminders);
  const [savingReminder, setSavingReminder] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);
  const { playSample, isPlaying } = useLessonAudio();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const handleSaveReminder = async () => {
    setReminderMessage(null);
    setSavingReminder(true);
    try {
      const result = await saveReminders();
      if (!result.success) {
        setReminderMessage(result.errorMessage ?? 'Could not update reminders.');
      } else if (reminders.enabled) {
        setReminderMessage(`Scheduled ${result.scheduledCount} weekly reminder${result.scheduledCount === 1 ? '' : 's'}.`);
      } else {
        setReminderMessage('Study reminders turned off.');
      }
    } finally {
      setSavingReminder(false);
    }
  };

  const handleConfirmDeleteAccount = () => {
    Alert.alert(
      'Delete Account?',
      'This will permanently delete your Nekolumi account, lessons, XP, streaks, and progress. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setDeletingAccount(true);
              try {
                await deleteAccount();
                queryClient.clear();
                if (router.canDismiss()) {
                  router.dismissAll();
                }
                router.replace('/(auth)/login');
              } catch {
                Alert.alert(
                  'Could Not Delete Account',
                  'Please check your internet connection and try again.',
                );
              } finally {
                setDeletingAccount(false);
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Settings" subtitle="Preferences & offline setup" showBack />

        <Card style={styles.groupCard}>
          <Text style={[styles.groupTitle, { color: colors.primary }]}>Learning Display</Text>
          <SettingToggleRow
            title="Show Romaji Hints"
            description="Display Latin pronunciation guides under Japanese text"
            value={settings.showRomaji}
            onToggle={() => settings.toggleSetting('showRomaji')}
          />
          <SettingToggleRow
            title="Show Furigana"
            description="Display small kana reading helpers above kanji"
            value={settings.showFurigana}
            onToggle={() => settings.toggleSetting('showFurigana')}
          />
          <SettingToggleRow
            title="Sound Effects & Audio"
            description="Enable playback cues during lessons and flashcards"
            value={settings.soundEnabled}
            onToggle={() => settings.toggleSetting('soundEnabled')}
          />
          <Button
            title={isPlaying ? 'Playing Japanese...' : 'Test Japanese Audio (こんにちは)'}
            variant="outline"
            size="sm"
            pill
            leftIcon="volume-high"
            onPress={() => playSample('こんにちは')}
          />
        </Card>

        <Card style={styles.groupCard}>
          <Text style={[styles.groupTitle, { color: colors.info }]}>Offline Preferences</Text>
          <SettingToggleRow
            title="Auto-download Lessons"
            description="Cache upcoming N5 units to local SQLite storage"
            value={settings.offlineAutoDownload}
            onToggle={() => settings.toggleSetting('offlineAutoDownload')}
          />
        </Card>

        <View style={styles.reminderSection}>
          <Text style={[styles.groupTitle, { color: colors.primary }]}>Study Reminder Schedule</Text>
          <ReminderPicker value={reminders} onChange={setRemindersDraft} />
          <Button
            title="Save Reminder Schedule"
            variant="primary"
            pill
            fullWidth
            loading={savingReminder}
            onPress={() => {
              void handleSaveReminder();
            }}
          />
          {reminderMessage ? (
            <Text style={[styles.envText, { color: colors.primary, textAlign: 'center' }]}>
              {reminderMessage}
            </Text>
          ) : null}
        </View>

        <Card style={styles.groupCard}>
          <Text style={[styles.groupTitle, { color: colors.textMuted }]}>About</Text>
          <Button
            title="About Nekolumi"
            variant="ghost"
            size="sm"
            leftIcon="information-circle-outline"
            onPress={() => setAboutOpen(true)}
          />
          <Button
            title="Open Source Licenses"
            variant="ghost"
            size="sm"
            leftIcon="document-text-outline"
            onPress={() => router.push('/licenses')}
          />
        </Card>

        <AboutModal visible={aboutOpen} onClose={() => setAboutOpen(false)} />

        <Button
          title={isSignedIn ? 'Log Out' : 'Log In / Get Started'}
          variant="outline"
          pill
          fullWidth
          onPress={() => {
            if (!isSignedIn) {
              router.push('/(auth)/welcome');
              return;
            }
            Alert.alert('Log Out', 'Are you sure you want to log out of Nekolumi?', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Log Out',
                style: 'destructive',
                onPress: () => {
                  void (async () => {
                    await signOut();
                    queryClient.clear();
                    if (router.canDismiss()) {
                      router.dismissAll();
                    }
                    router.replace('/(auth)/login');
                  })();
                },
              },
            ]);
          }}
        />

        {isSignedIn ? (
          <Button
            title="Delete Account"
            variant="ghost"
            size="sm"
            loading={deletingAccount}
            leftIcon="trash-outline"
            onPress={handleConfirmDeleteAccount}
          />
        ) : null}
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
  groupCard: {
    gap: Spacing.md,
  },
  reminderSection: {
    gap: Spacing.sm + 2,
  },
  groupTitle: {
    ...Typography.label,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    minHeight: 48,
  },
  toggleText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...Typography.bodyBold,
  },
  rowDesc: {
    ...Typography.caption,
    fontWeight: '400',
  },
  envText: {
    ...Typography.caption,
    fontWeight: '500',
  },
});
