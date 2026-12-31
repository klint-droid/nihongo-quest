import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark, WelcomeHeroArt } from '@/components/onboarding';
import { Button } from '@/components/ui';
import { Layout, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export default function WelcomeScreen() {
  const { colors } = useColorTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Top brand mark */}
        <View style={styles.brandRow}>
          <BrandMark size={42} />
        </View>

        {/* Hero mascot & Japanese art */}
        <View style={styles.heroWrap}>
          <WelcomeHeroArt />
        </View>

        {/* Editorial headline & copy */}
        <View style={styles.copyBlock}>
          <Text style={[styles.headline, { color: colors.text }]}>
            Your Japanese journey starts here.
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Master Hiragana, everyday vocabulary, grammar, and speaking through short, playful
            lessons built to fit your day.
          </Text>
        </View>

        {/* Clear dual actions */}
        <View style={styles.actions}>
          <Button
            title="Get Started"
            variant="primary"
            fullWidth
            pill
            rightIcon="arrow-forward"
            onPress={() => router.push('/(auth)/onboarding')}
          />
          <Button
            title="Log In"
            variant="outline"
            fullWidth
            pill
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  brandRow: {
    alignItems: 'center',
    paddingTop: Spacing.xs,
  },
  heroWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.sm,
  },
  copyBlock: {
    alignItems: 'center',
    gap: Spacing.sm + 2,
    paddingHorizontal: Spacing.sm,
  },
  headline: {
    ...Typography.display,
    fontSize: 31,
    lineHeight: 38,
    textAlign: 'center',
  },
  description: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 340,
  },
  actions: {
    gap: Spacing.sm + 2,
    paddingTop: Spacing.sm,
  },
});
