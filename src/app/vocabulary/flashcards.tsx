import { useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, EmptyState, LoadingState, ProgressBar, ScreenHeader } from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { FlashcardView, useVocabularyDeck } from '@/features/vocabulary';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { progressApi } from '@/services/api/progressApi';
import { useAuthStore, useGamificationStore } from '@/stores';
import { JlptLevel } from '@/types/learning';
import { triggerLightImpact } from '@/utils';

const LEVEL_FILTERS: ReadonlyArray<'ALL' | JlptLevel> = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

export default function VocabularyFlashcardsScreen() {
  const { colors } = useColorTheme();
  const queryClient = useQueryClient();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | JlptLevel>('ALL');
  const apiLevel = selectedFilter === 'ALL' ? undefined : selectedFilter;
  const { data: deck, isLoading } = useVocabularyDeck(apiLevel);
  const { isPlaying, playSample } = useLessonAudio();
  const awardXp = useGamificationStore((state) => state.awardXp);
  const applyServerStats = useGamificationStore((state) => state.applyServerStats);
  const incrementDailyChallenge = useGamificationStore((state) => state.incrementDailyChallenge);

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const safeIndex = deck && deck.length > 0 ? index % deck.length : 0;
  const current = deck && deck.length > 0 ? deck[safeIndex] : null;
  const progress = deck && deck.length > 0 ? (safeIndex + 1) / deck.length : 0;

  const handleSelectFilter = (next: 'ALL' | JlptLevel) => {
    triggerLightImpact();
    setSelectedFilter(next);
    setIndex(0);
    setRevealed(false);
  };

  const goNext = (markKnown: boolean) => {
    if (!deck || !current) {
      return;
    }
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
    if (!deck || deck.length === 0) {
      return;
    }
    setRevealed(false);
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Vocabulary Flashcards"
          subtitle={
            current
              ? `Card ${safeIndex + 1} of ${deck?.length ?? 0} • ${reviewedCount} reviewed`
              : `${reviewedCount} reviewed`
          }
          showBack
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}>
          {LEVEL_FILTERS.map((item) => {
            const active = selectedFilter === item;
            return (
              <Pressable
                key={item}
                onPress={() => handleSelectFilter(item)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? Palette.forest : colors.surface,
                    borderColor: active ? Palette.forest : colors.border,
                  },
                ]}>
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text }]}>
                  {item === 'ALL' ? 'All Levels' : item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {isLoading ? (
          <LoadingState message="Loading flashcards..." />
        ) : !current ? (
          <EmptyState
            title={`No ${selectedFilter} words yet`}
            description="Try another JLPT level while more vocabulary is added."
          />
        ) : (
          <>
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
          </>
        )}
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
  chipRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  chipText: {
    ...Typography.caption,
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
