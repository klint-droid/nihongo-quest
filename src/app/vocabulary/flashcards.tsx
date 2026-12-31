import { useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, LoadingState, ProgressBar, ScreenHeader } from '@/components/ui';
import { Layout, Spacing, Typography } from '@/constants/designSystem';
import { FlashcardView, useVocabularyDeck } from '@/features/vocabulary';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { progressApi } from '@/services/api/progressApi';
import { useAuthStore, useGamificationStore } from '@/stores';

export default function VocabularyFlashcardsScreen() {
  const { colors } = useColorTheme();
  const queryClient = useQueryClient();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const { data: deck, isLoading } = useVocabularyDeck();
  const { isPlaying, playSample } = useLessonAudio();
  const awardXp = useGamificationStore((state) => state.awardXp);
  const applyServerStats = useGamificationStore((state) => state.applyServerStats);
  const incrementDailyChallenge = useGamificationStore((state) => state.incrementDailyChallenge);

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  if (isLoading || !deck) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingState message="Loading flashcards..." />
      </SafeAreaView>
    );
  }

  const current = deck[index] ?? deck[0];
  const progress = (index + 1) / deck.length;

  const goNext = (markKnown: boolean) => {
    if (markKnown) {
      setReviewedCount((prev) => prev + 1);
      awardXp(2);
      incrementDailyChallenge();
      if (isSignedIn) {
        void progressApi
          .reviewVocabulary(current.id)
          .then((serverStats) => {
            applyServerStats(serverStats);
            void queryClient.invalidateQueries({ queryKey: ['gamification'] });
            void queryClient.invalidateQueries({ queryKey: ['progress', 'weekly'] });
          })
          .catch(() => {});
      }
    }
    setRevealed(false);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  const goPrev = () => {
    setRevealed(false);
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader
          title="Vocabulary Flashcards"
          subtitle={`Card ${index + 1} of ${deck.length} • ${reviewedCount} reviewed`}
          showBack
        />

        <ProgressBar progress={progress} height={12} accessibilityLabel="Flashcard deck progress" />

        <FlashcardView
          phrase={current}
          revealed={revealed}
          onFlip={() => setRevealed((prev) => !prev)}
          onPlayAudio={() => playSample(current.japanese)}
          isPlayingAudio={isPlaying}
        />

        {current.notes ? (
          <Text style={[styles.notes, { color: colors.textSecondary }]}>Tip: {current.notes}</Text>
        ) : null}

        <View style={styles.actionsRow}>
          <Button
            title="Review Again"
            variant="outline"
            style={styles.actionBtn}
            onPress={() => goNext(false)}
          />
          <Button
            title="Got It (+2 XP)"
            variant="primary"
            style={styles.actionBtn}
            leftIcon="checkmark"
            onPress={() => goNext(true)}
          />
        </View>

        <Button title="Previous Card" variant="ghost" onPress={goPrev} leftIcon="arrow-back" />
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
  notes: {
    ...Typography.label,
    fontWeight: '400',
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionBtn: {
    flex: 1,
  },
});
