import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoadingState, MochiMascot, ScreenHeader } from '@/components/ui';
import { Layout, Spacing } from '@/constants/designSystem';
import { GrammarCard, useGrammarPoints } from '@/features/grammar';
import { useColorTheme } from '@/hooks/useColorTheme';

export default function GrammarLessonsScreen() {
  const { colors } = useColorTheme();
  const { data: points, isLoading } = useGrammarPoints();

  if (isLoading || !points) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingState message="Loading grammar lessons..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Grammar Lessons" subtitle="Tap any pattern to see examples" showBack />

        <MochiMascot
          size={58}
          mood="happy"
          speechBubble="Japanese puts verbs at the end — you'll love how logical it is!"
        />

        <View style={styles.list}>
          {points.map((point) => (
            <GrammarCard key={point.id} point={point} />
          ))}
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
  list: {
    gap: Spacing.md,
  },
});
