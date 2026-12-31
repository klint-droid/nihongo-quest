import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnswerBanner } from '@/components/feedback/AnswerBanner';
import {
  Button,
  Card,
  EmptyState,
  LoadingState,
  ProgressBar,
  ScreenHeader,
} from '@/components/ui';
import { Layout, Radius, Shadows, Spacing, TouchTarget, Typography } from '@/constants/designSystem';
import { useLessonDetail } from '@/features/learning';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { useAuthStore, useGamificationStore, useLearningStore } from '@/stores';
import { triggerSelectionHaptic } from '@/utils';

export default function LessonExerciseScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const storedLessonId = useLearningStore((state) => state.activeLessonId);
  const lessonId = params.id ?? storedLessonId ?? 'lesson-102';

  const { colors } = useColorTheme();
  const { data: lesson, isLoading } = useLessonDetail(lessonId);
  const { isPlaying, playSample } = useLessonAudio();
  const queryClient = useQueryClient();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const submitLessonCompletion = useGamificationStore((state) => state.submitLessonCompletion);
  const setLastResult = useLearningStore((state) => state.setLastResult);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasChecked, setHasChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingState message="Loading exercises..." />
      </SafeAreaView>
    );
  }

  if (!lesson || lesson.exercises.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Exercises" showBack />
        <EmptyState
          title="No exercises yet"
          description="Return to the learning path and choose an available lesson."
          actionLabel="Go to Learn"
          onAction={() => router.replace('/(tabs)/learn')}
        />
      </SafeAreaView>
    );
  }

  const exercise = lesson.exercises[currentIndex];
  const selectedOption = exercise.options.find((opt) => opt.id === selectedOptionId);
  const isCorrect = Boolean(selectedOption?.isCorrect);
  const progress = (currentIndex + (hasChecked ? 1 : 0)) / lesson.exercises.length;
  const hasJapaneseChars = (text?: string) =>
    Boolean(text && /[\u3040-\u30ff\u4e00-\u9faf]/.test(text));
  const audioPromptText = hasJapaneseChars(exercise.japanesePrompt)
    ? exercise.japanesePrompt
    : undefined;

  const handleCheck = () => {
    if (!selectedOption) {
      return;
    }
    setHasChecked(true);
    if (selectedOption.isCorrect) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleContinue = () => {
    const isLast = currentIndex >= lesson.exercises.length - 1;
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setHasChecked(false);
      return;
    }

    const total = lesson.exercises.length;
    const accuracyPercent = Math.round((correctCount / total) * 100);
    const xpEarned = lesson.xpReward;

    void submitLessonCompletion(lesson.id, accuracyPercent, xpEarned, isSignedIn).then(() => {
      void queryClient.invalidateQueries({ queryKey: ['course', 'active'] });
      void queryClient.invalidateQueries({ queryKey: ['lessons', 'recommended'] });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      void queryClient.invalidateQueries({ queryKey: ['progress', 'weekly'] });
    });

    setLastResult({
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      xpEarned,
      correctCount,
      totalQuestions: total,
      accuracyPercent,
      streakUpdated: true,
    });

    router.replace('/lesson/results');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Exit lesson"
          style={[
            styles.closeBtn,
            Shadows.soft,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.progressWrap}>
          <ProgressBar
            progress={progress}
            height={12}
            color={colors.primaryBright}
            accessibilityLabel="Lesson progress"
          />
        </View>
        <Text style={[styles.counter, { color: colors.textSecondary }]}>
          {currentIndex + 1}/{lesson.exercises.length}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Animated.View key={exercise.id} entering={FadeInRight.duration(220)} style={styles.contentWrap}>
          <Text style={[styles.prompt, { color: colors.text }]}>{exercise.prompt}</Text>

          {exercise.japanesePrompt || exercise.romajiHint ? (
            <Card style={styles.stimulusCard}>
              {exercise.japanesePrompt ? (
                <Text style={[styles.stimulusJp, { color: colors.text }]}>
                  {exercise.japanesePrompt}
                </Text>
              ) : null}
              {exercise.romajiHint ? (
                <Text style={[styles.stimulusRomaji, { color: colors.primary }]}>
                  {exercise.romajiHint}
                </Text>
              ) : null}
              {audioPromptText ? (
                <Button
                  title={isPlaying ? 'Playing...' : 'Listen'}
                  variant="info"
                  size="sm"
                  pill
                  leftIcon={isPlaying ? 'volume-high' : 'volume-medium'}
                  onPress={() => playSample(audioPromptText)}
                />
              ) : null}
            </Card>
          ) : null}

          <View style={styles.optionsList}>
            {exercise.options.map((option) => {
              const isSelected = option.id === selectedOptionId;
              let borderColor: string = colors.border;
              let bgColor: string = colors.surface;

              if (hasChecked && option.isCorrect) {
                borderColor = colors.primaryBright;
                bgColor = colors.successSoft;
              } else if (hasChecked && isSelected && !option.isCorrect) {
                borderColor = colors.accentBright;
                bgColor = colors.errorSoft;
              } else if (isSelected) {
                borderColor = colors.primary;
                bgColor = colors.primarySoft;
              }

              return (
                <Pressable
                  key={option.id}
                  disabled={hasChecked}
                  onPress={() => {
                    triggerSelectionHaptic();
                    setSelectedOptionId(option.id);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected, disabled: hasChecked }}
                  accessibilityLabel={`${option.label}${option.sublabel ? `, ${option.sublabel}` : ''}`}
                  style={[
                    styles.optionCard,
                    Shadows.soft,
                    {
                      backgroundColor: bgColor,
                      borderColor,
                      borderWidth: isSelected || (hasChecked && option.isCorrect) ? 2 : 1,
                    },
                  ]}>
                  <View style={styles.optionText}>
                    <Text style={[styles.optionLabel, { color: colors.text }]}>{option.label}</Text>
                    {option.sublabel ? (
                      <Text style={[styles.optionSublabel, { color: colors.textSecondary }]}>
                        {option.sublabel}
                      </Text>
                    ) : null}
                  </View>
                  <Ionicons
                    name={
                      hasChecked && option.isCorrect
                        ? 'checkmark-circle'
                        : hasChecked && isSelected && !option.isCorrect
                          ? 'close-circle'
                          : isSelected
                            ? 'radio-button-on'
                            : 'radio-button-off'
                    }
                    size={22}
                    color={
                      hasChecked && option.isCorrect
                        ? colors.primary
                        : hasChecked && isSelected && !option.isCorrect
                          ? colors.error
                          : isSelected
                            ? colors.primary
                            : colors.borderStrong
                    }
                  />
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </ScrollView>

      {hasChecked ? (
        <AnswerBanner
          isCorrect={isCorrect}
          explanation={exercise.explanation}
          continueLabel={currentIndex >= lesson.exercises.length - 1 ? 'See Results' : 'Continue'}
          onContinue={handleContinue}
        />
      ) : (
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <Button
            title="Check Answer"
            onPress={handleCheck}
            disabled={!selectedOptionId}
            pill
            fullWidth
          />
        </SafeAreaView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Layout.screenPadding,
    paddingVertical: Spacing.sm,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  closeBtn: {
    width: TouchTarget.iconButton,
    height: TouchTarget.iconButton,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressWrap: { flex: 1 },
  counter: {
    ...Typography.caption,
  },
  scroll: {
    padding: Layout.screenPadding,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  contentWrap: {
    gap: Spacing.lg,
  },
  prompt: {
    ...Typography.h1,
  },
  stimulusCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xxl,
  },
  stimulusJp: {
    ...Typography.kanaHero,
    textAlign: 'center',
  },
  stimulusRomaji: {
    ...Typography.h3,
  },
  optionsList: {
    gap: Spacing.sm + 2,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    minHeight: 60,
    gap: Spacing.sm,
  },
  optionText: {
    flex: 1,
    gap: 1,
  },
  optionLabel: {
    ...Typography.bodyBold,
  },
  optionSublabel: {
    ...Typography.label,
  },
  footer: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
});
