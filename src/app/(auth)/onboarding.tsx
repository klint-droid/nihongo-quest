import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BrandMark,
  DiscoverIllustration,
  OnboardingProgress,
  PaceIllustration,
  PracticeIllustration,
  ReminderPicker,
} from '@/components/onboarding';
import { Badge, Button } from '@/components/ui';
import { Layout, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useAuthStore, useOnboardingStore } from '@/stores';

interface IntroStep {
  id: string;
  badge: string;
  badgeTone: 'info' | 'highlight' | 'primary';
  headline: string;
  description: string;
  highlights: string[];
  renderArt: () => React.ReactNode;
}

const INTRO_STEPS: IntroStep[] = [
  {
    id: 'discover',
    badge: 'Step 1 • Foundations',
    badgeTone: 'info',
    headline: 'Discover the world of Japanese.',
    description:
      'Start from scratch with friendly introductions to Hiragana, Katakana, essential words, and clear N5 grammar.',
    highlights: ['Hiragana & Katakana scripts', 'Everyday vocabulary', 'Simple sentence grammar'],
    renderArt: () => <DiscoverIllustration />,
  },
  {
    id: 'pace',
    badge: 'Step 2 • Motivation',
    badgeTone: 'highlight',
    headline: 'Small lessons. Big progress.',
    description:
      'Bite-sized 5-minute sessions keep learning fun and realistic while XP, streaks, and badges celebrate every milestone.',
    highlights: ['Short interactive lessons', 'Earn XP & achievements', 'Build daily study streaks'],
    renderArt: () => <PaceIllustration />,
  },
  {
    id: 'practice',
    badge: 'Step 3 • Skills',
    badgeTone: 'primary',
    headline: 'Practice your way to confidence.',
    description:
      'Combine writing canvas drills, vocabulary flashcards, audio listening, and real voice comparison every day.',
    highlights: ['Interactive kana writing', 'Quick vocabulary quizzes', 'Listening & speaking studio'],
    renderArt: () => <PracticeIllustration />,
  },
];

const TOTAL_STEPS = 4;

export default function OnboardingScreen() {
  const { colors } = useColorTheme();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const hydrate = useOnboardingStore((state) => state.hydrate);
  const reminders = useOnboardingStore((state) => state.reminders);
  const setRemindersDraft = useOnboardingStore((state) => state.setRemindersDraft);
  const saveReminders = useOnboardingStore((state) => state.saveReminders);
  const markOnboardingComplete = useOnboardingStore((state) => state.markOnboardingComplete);

  const [step, setStep] = useState(0); // 0..2 intro, 3 reminders
  const [isSaving, setIsSaving] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const finishOnboarding = async () => {
    await markOnboardingComplete();
    if (isSignedIn) {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/(tabs)/profile');
      }
      return;
    }
    router.replace('/(auth)/register');
  };

  const handleBack = () => {
    setStatusError(null);
    if (step > 0) {
      setStep((prev) => prev - 1);
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else if (isSignedIn) {
      router.replace('/(tabs)/profile');
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  const handleContinue = () => {
    setStatusError(null);
    if (step < TOTAL_STEPS - 1) {
      setStep((prev) => prev + 1);
    }
  };

  const handleSaveReminder = async () => {
    setStatusError(null);
    if (reminders.enabled && reminders.weekdays.length === 0) {
      setStatusError('Select at least one learning day, or tap Skip for now.');
      return;
    }

    setIsSaving(true);
    try {
      const result = await saveReminders();
      if (!result.success && result.errorMessage) {
        setStatusError(result.errorMessage);
        setIsSaving(false);
        return;
      }
      await finishOnboarding();
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkipReminder = async () => {
    setStatusError(null);
    setIsSaving(true);
    try {
      await saveReminders({ ...reminders, enabled: false });
      await finishOnboarding();
    } finally {
      setIsSaving(false);
    }
  };

  const isReminderStep = step === TOTAL_STEPS - 1;
  const activeIntro = INTRO_STEPS[Math.min(step, INTRO_STEPS.length - 1)];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <BrandMark size={28} showWordmark={false} />
          <Text style={[styles.brandText, { color: colors.textSecondary }]}>Nekolumi</Text>
        </View>
        <OnboardingProgress
          currentStep={step + 1}
          totalSteps={TOTAL_STEPS}
          onBack={handleBack}
          onSkip={!isReminderStep ? finishOnboarding : undefined}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {!isReminderStep ? (
          <Animated.View
            key={activeIntro.id}
            entering={FadeInRight.duration(240)}
            exiting={FadeOutLeft.duration(180)}
            style={styles.stepContent}>
            {activeIntro.renderArt()}

            <View style={styles.copyBlock}>
              <Badge label={activeIntro.badge} tone={activeIntro.badgeTone} />
              <Text style={[styles.headline, { color: colors.text }]}>
                {activeIntro.headline}
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                {activeIntro.description}
              </Text>
            </View>

            <View style={styles.highlightList}>
              {activeIntro.highlights.map((item) => (
                <View key={item} style={styles.highlightRow}>
                  <View style={[styles.checkCircle, { backgroundColor: colors.primarySoft }]}>
                    <Ionicons name="checkmark" size={14} color={colors.primary} />
                  </View>
                  <Text style={[styles.highlightText, { color: colors.text }]}>{item}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        ) : (
          <Animated.View
            key="reminders"
            entering={FadeInRight.duration(240)}
            exiting={FadeOutLeft.duration(180)}
            style={styles.stepContent}>
            <View style={styles.copyBlock}>
              <Badge label="Step 4 • Daily Habit" tone="accent" icon="notifications" />
              <Text style={[styles.headline, { color: colors.text }]}>
                Make time for Japanese!
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                Choose a gentle daily reminder time and learning days. You can update or turn these
                off anytime.
              </Text>
            </View>

            <ReminderPicker value={reminders} onChange={setRemindersDraft} />

            {statusError ? (
              <View
                style={[styles.errorBanner, { backgroundColor: colors.errorSoft }]}
                accessibilityRole="alert">
                <Ionicons name="alert-circle" size={18} color={colors.error} />
                <Text style={[styles.errorText, { color: colors.error }]}>{statusError}</Text>
              </View>
            ) : null}
          </Animated.View>
        )}
      </ScrollView>

      {/* Consistent bottom action footer */}
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        {!isReminderStep ? (
          <Button
            title="Continue"
            variant="primary"
            fullWidth
            pill
            rightIcon="arrow-forward"
            onPress={handleContinue}
          />
        ) : (
          <View style={styles.reminderActions}>
            <Button
              title={reminders.enabled ? 'Save Reminder' : 'Continue Without Reminders'}
              variant="primary"
              fullWidth
              pill
              loading={isSaving}
              onPress={() => {
                void handleSaveReminder();
              }}
            />
            <Button
              title="Skip for Now"
              variant="ghost"
              size="md"
              disabled={isSaving}
              onPress={() => {
                void handleSkipReminder();
              }}
            />
          </View>
        )}
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topHeader: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
  },
  brandText: {
    ...Typography.caption,
    letterSpacing: 0.3,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  stepContent: {
    gap: Spacing.lg,
  },
  copyBlock: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headline: {
    ...Typography.h1,
    fontSize: 27,
    lineHeight: 33,
    textAlign: 'center',
  },
  description: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 340,
  },
  highlightList: {
    gap: Spacing.sm,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 300,
    paddingTop: Spacing.xs,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    ...Typography.label,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  errorText: {
    ...Typography.caption,
    flex: 1,
  },
  footer: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  reminderActions: {
    gap: 4,
  },
});
