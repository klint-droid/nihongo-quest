import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, MochiMascot } from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useLearningStore } from '@/stores';
import { triggerSuccessHaptic } from '@/utils';

export default function LessonResultsScreen() {
  const { colors } = useColorTheme();
  const result = useLearningStore((state) => state.lastResult);

  useEffect(() => {
    triggerSuccessHaptic();
  }, []);

  const xp = result?.xpEarned ?? 20;
  const accuracy = result?.accuracyPercent ?? 100;
  const correct = result?.correctCount ?? 0;
  const total = result?.totalQuestions ?? 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Animated.View entering={ZoomIn.duration(400)} style={styles.mascotWrap}>
          <View style={[styles.halo, { backgroundColor: colors.primarySoft }]}>
            <MochiMascot size={102} mood="cheering" />
          </View>
        </Animated.View>

        <Text style={[styles.jpCongrats, { color: colors.accentBright }]}>よくできました！</Text>
        <Text style={[styles.title, { color: colors.text }]}>Lesson Complete</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {result?.lessonTitle ?? 'Japanese Practice'}
        </Text>

        <View style={styles.statsRow}>
          <Card variant="highlightSoft" elevated={false} style={styles.statCard}>
            <Ionicons name="star" size={26} color={Palette.yellowDeep} />
            <Text style={[styles.statValue, { color: Palette.yellowDeep }]}>+{xp}</Text>
            <Text style={[styles.statLabel, { color: Palette.yellowDeep }]}>XP Earned</Text>
          </Card>

          <Card variant="primarySoft" elevated={false} style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={26} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.primary }]}>{accuracy}%</Text>
            <Text style={[styles.statLabel, { color: colors.primary }]}>
              {correct}/{total} Right
            </Text>
          </Card>
        </View>

        <View style={styles.actions}>
          <Button
            title="Continue Journey"
            fullWidth
            pill
            rightIcon="arrow-forward"
            onPress={() => router.replace('/(tabs)/learn')}
          />
          <Button
            title="Back to Home"
            variant="outline"
            fullWidth
            pill
            onPress={() => router.replace('/(tabs)')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Layout.screenPadding,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  mascotWrap: {
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  halo: {
    width: 152,
    height: 152,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jpCongrats: {
    ...Typography.h2,
    textAlign: 'center',
  },
  title: {
    ...Typography.display,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.body,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xl,
  },
  statValue: {
    ...Typography.display,
  },
  statLabel: {
    ...Typography.label,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
});
