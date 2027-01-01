import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, LoadingState, MochiMascot, ScreenHeader } from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { GrammarCard, useGrammarPoints } from '@/features/grammar';
import { useColorTheme } from '@/hooks/useColorTheme';
import { JlptLevel } from '@/types/learning';
import { triggerLightImpact } from '@/utils';

const LEVEL_FILTERS: ReadonlyArray<'ALL' | JlptLevel> = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

export default function GrammarLessonsScreen() {
  const { colors } = useColorTheme();
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | JlptLevel>('ALL');
  const apiLevel = selectedFilter === 'ALL' ? undefined : selectedFilter;
  const { data: points, isLoading } = useGrammarPoints(apiLevel);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Grammar Lessons" subtitle="Tap any pattern to see examples" showBack />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}>
          {LEVEL_FILTERS.map((item) => {
            const active = selectedFilter === item;
            return (
              <Pressable
                key={item}
                onPress={() => {
                  triggerLightImpact();
                  setSelectedFilter(item);
                }}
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

        <MochiMascot
          size={58}
          mood="happy"
          speechBubble="Japanese puts verbs at the end — you'll love how logical it is!"
        />

        {isLoading ? (
          <LoadingState message="Loading grammar lessons..." />
        ) : !points || points.length === 0 ? (
          <EmptyState
            title={`No ${selectedFilter} grammar yet`}
            description="Try another JLPT level while more patterns are added."
          />
        ) : (
          <View style={styles.list}>
            {points.map((point) => (
              <GrammarCard key={point.id} point={point} />
            ))}
          </View>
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
  list: {
    gap: Spacing.md,
  },
});
