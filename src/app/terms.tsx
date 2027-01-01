import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, ScreenHeader } from '@/components/ui';
import { Layout, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export default function TermsScreen() {
  const { colors } = useColorTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Terms and Conditions" subtitle="Updated January 1, 2027" showBack />

        <Card padding={Spacing.lg} style={styles.card}>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Welcome to Nihongo Quest, published by Affinitec and developed by Klint M. Ruales. By
            creating an account or using the app, you agree to these terms.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>1. Using Nihongo Quest</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Nihongo Quest provides educational Japanese lessons, kana writing practice, vocabulary
            flashcards, grammar guides, reading passages, and speaking feedback for personal
            learning use.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>2. Accounts & Security</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            You are responsible for keeping your account credentials secure and for activity under
            your account. Do not misuse the service, attempt unauthorized access, or disrupt API
            operations.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>3. Learning Content</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Original app design, branding, and custom lesson materials belong to Nihongo Quest and
            Affinitec. Open-source libraries, fonts, and reference dictionary data remain under
            their respective licenses listed in Settings → Open Source Licenses.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>4. AI & Availability</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Pronunciation feedback is automated for practice purposes and may occasionally be
            imperfect. The service is provided on an &ldquo;as is&rdquo; basis and features may
            evolve over time.
          </Text>

          <Text style={[styles.heading, { color: colors.primary }]}>5. Updates to Terms</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            We may update these Terms and Conditions as Nihongo Quest grows. Continued use of the
            app after updates indicates acceptance of the revised terms.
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
