import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressBar,
  ScreenHeader,
} from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { contentApi } from '@/services/api/contentApi';
import { JlptLevel } from '@/types/learning';
import { extractErrorMessage, triggerLightImpact } from '@/utils';

const LEVEL_FILTERS: ReadonlyArray<'ALL' | JlptLevel> = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

export default function KanjiTrainerScreen() {
  const { colors } = useColorTheme();
  const { playSample, isPlaying } = useLessonAudio();
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | JlptLevel>('ALL');
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const apiLevel = selectedFilter === 'ALL' ? undefined : selectedFilter;
  const { data: kanjiList, isLoading, error, refetch } = useQuery({
    queryKey: ['kanji', selectedFilter],
    queryFn: () => contentApi.getKanjiCharacters(apiLevel),
  });

  const safeIndex = kanjiList && kanjiList.length > 0 ? index % kanjiList.length : 0;
  const current = kanjiList && kanjiList.length > 0 ? kanjiList[safeIndex] : null;
  const progress = kanjiList && kanjiList.length > 0 ? (safeIndex + 1) / kanjiList.length : 0;

  const handleSelectFilter = (next: 'ALL' | JlptLevel) => {
    triggerLightImpact();
    setSelectedFilter(next);
    setIndex(0);
    setRevealed(false);
  };

  const goStep = (delta: number) => {
    if (!kanjiList || kanjiList.length === 0) {
      return;
    }
    triggerLightImpact();
    setRevealed(false);
    setIndex((prev) => (prev + delta + kanjiList.length) % kanjiList.length);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Kanji Trainer"
          subtitle={
            current
              ? `Card ${safeIndex + 1} of ${kanjiList?.length ?? 0} • ${selectedFilter === 'ALL' ? 'N5–N1' : selectedFilter}`
              : 'Readings, meanings & examples'
          }
          showBack
        />

        {/* JLPT Level Filter Chips */}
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
          <LoadingState message="Loading kanji..." />
        ) : error ? (
          <ErrorState
            message={extractErrorMessage(error, 'Could not load kanji characters.')}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : !current ? (
          <EmptyState
            title={`No ${selectedFilter} kanji yet`}
            description="Try another JLPT level while we expand the kanji bank."
          />
        ) : (
          <>
            <ProgressBar progress={progress} height={10} accessibilityLabel="Kanji deck progress" />

            <Card
              onPress={() => {
                triggerLightImpact();
                setRevealed((prev) => !prev);
              }}
              accessibilityLabel={`Kanji ${current.character}, tap to ${revealed ? 'hide' : 'reveal'} readings and meaning`}
              style={[styles.kanjiCard, { borderColor: colors.border }]}>
              <View style={styles.cardTopRow}>
                <Badge label={`JLPT ${current.jlptLevel}`} tone="forest" />
                <Badge label={`${current.strokeCount} strokes`} tone="neutral" />
              </View>

              <Text style={[styles.kanjiGlyph, { color: colors.text }]}>{current.character}</Text>

              {revealed ? (
                <View style={styles.revealSection}>
                  <Text style={[styles.meaningText, { color: colors.primary }]}>
                    {current.meaning}
                  </Text>

                  <View style={styles.readingsGrid}>
                    <View style={[styles.readingBox, { backgroundColor: colors.surfaceWarm }]}>
                      <Text style={[styles.readingLabel, { color: colors.textMuted }]}>
                        ON&apos;YOMI
                      </Text>
                      <Text style={[styles.readingValue, { color: colors.text }]}>
                        {current.onyomi || '—'}
                      </Text>
                    </View>
                    <View style={[styles.readingBox, { backgroundColor: colors.surfaceWarm }]}>
                      <Text style={[styles.readingLabel, { color: colors.textMuted }]}>
                        KUN&apos;YOMI
                      </Text>
                      <Text style={[styles.readingValue, { color: colors.text }]}>
                        {current.kunyomi || '—'}
                      </Text>
                    </View>
                  </View>

                  {current.exampleWord ? (
                    <Pressable
                      onPress={() => playSample(current.exampleReading ?? current.exampleWord ?? '')}
                      style={[styles.exampleBox, { backgroundColor: Palette.greenLight }]}>
                      <View style={styles.exampleTextCol}>
                        <Text style={[styles.exampleWord, { color: Palette.forest }]}>
                          {current.exampleWord}{' '}
                          {current.exampleReading ? `(${current.exampleReading})` : ''}
                        </Text>
                        <Text style={[styles.exampleMeaning, { color: Palette.inkSecondary }]}>
                          {current.exampleMeaning ?? ''}
                        </Text>
                      </View>
                      <Ionicons
                        name={isPlaying ? 'volume-high' : 'volume-medium-outline'}
                        size={20}
                        color={Palette.forest}
                      />
                    </Pressable>
                  ) : null}
                </View>
              ) : (
                <View style={styles.tapHintRow}>
                  <Ionicons name="eye-outline" size={16} color={colors.textMuted} />
                  <Text style={[styles.tapHint, { color: colors.textMuted }]}>
                    Tap card to reveal meaning &amp; readings
                  </Text>
                </View>
              )}
            </Card>

            <View style={styles.actionsRow}>
              <Button
                title="Previous"
                variant="outline"
                style={styles.flexBtn}
                onPress={() => goStep(-1)}
              />
              <Button
                title="Next Kanji"
                variant="primary"
                style={styles.flexBtn}
                onPress={() => goStep(1)}
              />
            </View>

            <Button
              title={revealed ? 'Practice Writing Canvas' : 'Listen to Example'}
              variant="secondary"
              pill
              fullWidth
              leftIcon={revealed ? 'brush' : 'volume-high'}
              onPress={() => {
                if (revealed) {
                  router.push('/writing');
                } else {
                  playSample(current.exampleReading ?? current.exampleWord ?? current.character);
                }
              }}
            />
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
  kanjiCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.xl,
  },
  cardTopRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kanjiGlyph: {
    fontSize: 96,
    lineHeight: 112,
    fontFamily: Typography.h1.fontFamily,
  },
  tapHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
  },
  tapHint: {
    ...Typography.caption,
  },
  revealSection: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.md,
  },
  meaningText: {
    ...Typography.h2,
    textAlign: 'center',
  },
  readingsGrid: {
    width: '100%',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  readingBox: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: Spacing.sm + 2,
    alignItems: 'center',
    gap: 2,
  },
  readingLabel: {
    ...Typography.caption,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  readingValue: {
    ...Typography.bodyBold,
    textAlign: 'center',
  },
  exampleBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  exampleTextCol: {
    flex: 1,
    gap: 2,
  },
  exampleWord: {
    ...Typography.bodyBold,
  },
  exampleMeaning: {
    ...Typography.caption,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
});
