import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, ScreenHeader } from '@/components/ui';
import { Layout, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export default function PrivacyScreen() {
  const { colors } = useColorTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Privacy Policy" subtitle="Updated January 1, 2027" showBack />

        <Card padding={Spacing.lg} style={styles.card}>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Your privacy matters. This Privacy Policy explains how Nihongo Quest (published by
            Affinitec) handles information when you use the mobile app and its services.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>1. Information We Collect</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            • Account details: your display name, email address, and profile avatar (when signing
            in with email or Google). Passwords are stored only as salted BCrypt hashes.{'\n'}•
            Learning progress: completed lessons, XP, streaks, daily goals, vocabulary reviews,
            writing practice counts, and speaking scores.{'\n'}• Optional audio: only when you
            record speech in Speaking Studio, the clip is sent securely over HTTPS for
            transcription and scoring. Raw audio clips are not permanently stored by our backend.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>2. Local Device Storage</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Authentication tokens are saved in encrypted device storage. Study reminder schedules,
            cached content, and app preferences are stored locally on your device.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>3. Third-Party Services</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Nihongo Quest relies on Google Sign-In for optional OAuth authentication, Groq
            Speech-to-Text for pronunciation scoring, and cloud hosting/database providers over
            HTTPS/TLS. We never sell or rent your personal data.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>4. Data Retention & Deletion</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Your progress remains stored while your account is active. You may request correction or
            deletion of your account data at any time through the support contact listed on the
            Google OAuth consent screen or our project repository.
          </Text>
        </Card>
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
  card: {
    gap: Spacing.sm + 2,
  },
  heading: {
    ...Typography.bodyBold,
    marginTop: Spacing.xs,
  },
  body: {
    ...Typography.label,
    fontWeight: '400',
    lineHeight: 22,
  },
});
