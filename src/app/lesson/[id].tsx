import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  MochiMascot,
} from '@/components/ui';
import { Layout, Palette, Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';
import { useLessonDetail } from '@/features/learning';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { useLearningStore } from '@/stores';
import { extractErrorMessage, triggerLightImpact } from '@/utils';

/**
 * Editorial Lesson Details screen inspired by modern 2026 Play Store learning apps:
 * full-bleed forest green hero header curving into a crisp white content sheet
 * with 3 pastel-tinted stat tiles (Sky / Peach / Lavender).
 */
export default function LessonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorTheme();
  const { data: lesson, isLoading, error, refetch } = useLessonDetail(id);
  const { isPlaying, lastPlayedLabel, playSample } = useLessonAudio();
  const setActiveLessonId = useLearningStore((state) => state.setActiveLessonId);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingState message="Preparing lesson..." />
      </SafeAreaView>
    );
  }

  if (error || !lesson) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ErrorState
          message={extractErrorMessage(error, 'This lesson could not be loaded.')}
          onRetry={() => {
            void refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const hasExercises = lesson.exercises.length > 0;

  return (
    <View style={[styles.root, { backgroundColor: '#245C46' }]}>
      <SafeAreaView edges={['top']} style={styles.heroSafe}>
        {/* Top controls */}
        <View style={styles.topControls}>
          <Pressable
            onPress={() => {
              triggerLightImpact();
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)/learn');
              }
            }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.heroIconBtn}>
            <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.topHeaderTitle}>Lesson Details</Text>
          <Pressable
            onPress={() => playSample(lesson.japanesePreview)}
            accessibilityRole="button"
            accessibilityLabel="Preview lesson audio"
            style={styles.heroIconBtn}>
            <Ionicons name={isPlaying ? 'volume-high' : 'volume-medium'} size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Hero mascot badge + title */}
        <View style={styles.heroCenter}>
          <View style={styles.mascotCircle}>
            <MochiMascot size={62} mood="happy" />
          </View>
          <Badge label="JLPT N5 • Beginner" tone="translucent" />
          <Text style={styles.heroTitle}>{lesson.title}</Text>
          <Text style={styles.heroSubtitle}>{lesson.japanesePreview}</Text>
        </View>
      </SafeAreaView>

      {/* Curved rising content sheet */}
      <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
        <ScrollView
          contentContainerStyle={styles.sheetScroll}
          showsVerticalScrollIndicator={false}>
          {/* 3 pastel stat tiles matching the reference visual rhythm */}
          <View style={styles.statRow}>
            <View style={[styles.statTile, { backgroundColor: Palette.skySoft }]}>
              <Ionicons name="book" size={20} color={Palette.skyInk} />
              <Text style={[styles.statNum, { color: Palette.ink }]}>{lesson.phrases.length}</Text>
              <Text style={[styles.statLabel, { color: Palette.inkSecondary }]}>Phrases</Text>
            </View>
            <View style={[styles.statTile, { backgroundColor: Palette.peachSoft }]}>
              <Ionicons name="checkbox" size={20} color={Palette.peachInk} />
              <Text style={[styles.statNum, { color: Palette.ink }]}>
                {lesson.exercises.length}
              </Text>
              <Text style={[styles.statLabel, { color: Palette.inkSecondary }]}>Quizzes</Text>
            </View>
            <View style={[styles.statTile, { backgroundColor: Palette.lavenderSoft }]}>
              <Ionicons name="time" size={20} color={Palette.lavenderInk} />
              <Text style={[styles.statNum, { color: Palette.ink }]}>
                {lesson.estimatedMinutes}.0
              </Text>
              <Text style={[styles.statLabel, { color: Palette.inkSecondary }]}>Minutes</Text>
            </View>
          </View>

          <Text style={[styles.introCopy, { color: colors.textSecondary }]}>
            {lesson.subtitle}. Tap any speaker button to hear the rhythm, then start the short
            interactive quiz to earn +{lesson.xpReward} XP.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Key Phrases</Text>

          {lesson.phrases.length > 0 ? (
            <View style={styles.phrasesList}>
              {lesson.phrases.map((phrase) => {
              const playingThis = isPlaying && lastPlayedLabel === phrase.japanese;
                return (
                  <View
                    key={phrase.id}
                    style={[
                      styles.phraseRow,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}>
                    <View style={[styles.phraseIconBox, { backgroundColor: colors.infoSoft }]}>
                      <Ionicons name="chatbubble-ellipses" size={18} color={colors.info} />
                    </View>
                    <View style={styles.phraseTextCol}>
                      <Text style={[styles.phraseJp, { color: colors.text }]}>
                        {phrase.japanese}
                      </Text>
                      <Text style={[styles.phraseMeta, { color: colors.textSecondary }]}>
                        {phrase.romaji} — {phrase.english}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => playSample(phrase.japanese)}
                      accessibilityRole="button"
                      accessibilityLabel={`Listen to ${phrase.romaji}`}
                      style={[
                        styles.playCircle,
                        {
                          backgroundColor: playingThis ? colors.primary : colors.primarySoft,
                        },
                      ]}>
                      <Ionicons
                        name={playingThis ? 'volume-high' : 'play'}
                        size={18}
                        color={playingThis ? '#FFFFFF' : colors.primary}
                      />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : (
            <EmptyState
              title="Lesson Unlocks Soon"
              description="Complete earlier units to unlock this lesson's phrases and quizzes."
            />
          )}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={[styles.ctaFooter, { backgroundColor: colors.surface }]}>
          {hasExercises ? (
            <Button
              title={`Start Quiz (+${lesson.xpReward} XP)`}
              variant="primary"
              fullWidth
              pill
              rightIcon="arrow-forward"
              onPress={() => {
                setActiveLessonId(lesson.id);
                router.push({ pathname: '/lesson/exercise', params: { id: lesson.id } });
              }}
            />
          ) : (
            <Button
              title="Back to Learning Path"
              variant="outline"
              fullWidth
              pill
              onPress={() => router.replace('/(tabs)/learn')}
            />
          )}
        </SafeAreaView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  heroSafe: {
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Spacing.xl,
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  heroIconBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeaderTitle: {
    ...Typography.bodyBold,
    color: '#FFFFFF',
    fontSize: 16,
  },
  heroCenter: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  mascotCircle: {
    width: 88,
    height: 88,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    ...Shadows.floating,
  },
  heroTitle: {
    ...Typography.h1,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroSubtitle: {
    ...Typography.h3,
    color: 'rgba(255,255,255,0.82)',
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    overflow: 'hidden',
  },
  sheetScroll: {
    padding: Layout.screenPadding,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  statRow: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
  },
  statTile: {
    flex: 1,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.sm,
    alignItems: 'flex-start',
    gap: 4,
    paddingLeft: Spacing.md,
  },
  statNum: {
    ...Typography.h1,
    fontSize: 22,
    marginTop: 2,
  },
  statLabel: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  introCopy: {
    ...Typography.body,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: -Spacing.xs,
  },
  phrasesList: {
    gap: Spacing.sm,
  },
  phraseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  phraseIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phraseTextCol: {
    flex: 1,
    gap: 1,
  },
  phraseJp: {
    ...Typography.bodyBold,
    fontSize: 16,
  },
  phraseMeta: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  playCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaFooter: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(37,43,40,0.06)',
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
});
