import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, ErrorState, ScreenHeader, Skeleton } from '@/components/ui';
import { Layout, Radius, Spacing, Typography } from '@/constants/designSystem';
import {
  SpeakingPromptCard,
  SpeechMatchStudio,
  useSpeakingPrompts,
} from '@/features/speaking';
import { useColorTheme, useLessonAudio, useVoiceRecorder } from '@/hooks';
import { speakingApi, SpeakingAssessmentResult } from '@/services/api/speakingApi';
import { useAuthStore, useGamificationStore } from '@/stores';
import { ApiErrorResponse } from '@/types/api';
import { JlptLevel } from '@/types/learning';
import { extractErrorMessage, triggerLightImpact } from '@/utils';

const LEVEL_FILTERS: ReadonlyArray<'ALL' | JlptLevel> = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

function extractApiMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = (error as Partial<ApiErrorResponse>).message;
    if (typeof msg === 'string' && msg.trim().length > 0) {
      return msg;
    }
  }
  return fallback;
}

export default function SpeakingScreen() {
  const { colors } = useColorTheme();
  const queryClient = useQueryClient();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const fetchServerStats = useGamificationStore((state) => state.fetchServerStats);
  const awardXp = useGamificationStore((state) => state.awardXp);

  const [selectedLevel, setSelectedLevel] = useState<'ALL' | JlptLevel>('ALL');
  const apiLevel = selectedLevel === 'ALL' ? undefined : selectedLevel;
  const { data: prompts, isLoading, error, refetch } = useSpeakingPrompts(apiLevel);
  const { isPlaying, lastPlayedLabel, playSample, stop: stopTts } = useLessonAudio();
  const recorder = useVoiceRecorder();

  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<'all' | 'pronunciation' | 'listening'>('all');
  const [isComparing, setIsComparing] = useState(false);
  const [isAssessing, setIsAssessing] = useState(false);
  const [isSavingAttempt, setIsSavingAttempt] = useState(false);
  const [assessment, setAssessment] = useState<SpeakingAssessmentResult | null>(null);
  const [assessmentMessage, setAssessmentMessage] = useState<string | null>(null);
  const [savedAttemptMessage, setSavedAttemptMessage] = useState<string | null>(null);

  const compareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (compareTimerRef.current) {
        clearTimeout(compareTimerRef.current);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.scrollContent}>
          <Skeleton height={44} width="65%" />
          <Skeleton height={290} borderRadius={Radius.xl} />
          <Skeleton height={180} borderRadius={Radius.xl} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ErrorState
          message={extractErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const promptList = prompts ?? [];
  const filteredPrompts =
    filterCategory === 'all'
      ? promptList
      : promptList.filter((item) => item.category === filterCategory);
  const activePrompt =
    promptList.find((item) => item.id === activePromptId) ?? filteredPrompts[0] ?? promptList[0] ?? null;

  const cancelCompare = () => {
    if (compareTimerRef.current) {
      clearTimeout(compareTimerRef.current);
      compareTimerRef.current = null;
    }
    setIsComparing(false);
  };

  const resetFeedback = () => {
    setAssessment(null);
    setAssessmentMessage(null);
    setSavedAttemptMessage(null);
  };

  const handleToggleMic = async (promptId: string) => {
    cancelCompare();
    if (recorder.isRecording) {
      await recorder.stopRecording();
      return;
    }
    stopTts();
    resetFeedback();
    if (activePromptId && activePromptId !== promptId) {
      recorder.clearRecording();
    }
    setActivePromptId(promptId);
    await recorder.startRecording();
  };

  const handleCompareBoth = () => {
    if (!activePrompt || !recorder.recordedUri || recorder.isRecording) {
      return;
    }
    cancelCompare();
    setIsComparing(true);
    playSample(activePrompt.japanese);

    const waitMs = Math.max(1500, activePrompt.targetDurationMs + 350);
    compareTimerRef.current = setTimeout(() => {
      void (async () => {
        await recorder.playRecording();
        setIsComparing(false);
        compareTimerRef.current = null;
      })();
    }, waitMs);
  };

  const handleAssess = async () => {
    if (!activePrompt || !recorder.recordedUri) {
      return;
    }
    if (!isSignedIn) {
      setAssessmentMessage('Sign in first to score your pronunciation on the server.');
      return;
    }
    setIsAssessing(true);
    setAssessmentMessage(null);
    try {
      const result = await speakingApi.assessRecording({
        promptId: activePrompt.id,
        expectedJapanese: activePrompt.japanese,
        audioUri: recorder.recordedUri,
      });
      setAssessment(result);
      void fetchServerStats();
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      void queryClient.invalidateQueries({ queryKey: ['progress', 'weekly'] });
    } catch (err) {
      setAssessmentMessage(
        extractApiMessage(
          err,
          'Pronunciation scoring is unavailable right now. Please check your connection and try again.',
        ),
      );
    } finally {
      setIsAssessing(false);
    }
  };

  const handleSaveAttempt = async (pacingScore: number) => {
    if (!activePrompt) {
      return;
    }
    setIsSavingAttempt(true);
    try {
      if (isSignedIn) {
        await speakingApi.recordAttempt(activePrompt.id, pacingScore);
        void fetchServerStats();
        void queryClient.invalidateQueries({ queryKey: ['gamification'] });
        void queryClient.invalidateQueries({ queryKey: ['progress', 'weekly'] });
      } else {
        awardXp(5);
      }
      setSavedAttemptMessage('Saved! +5 XP');
    } catch {
      awardXp(5);
      setSavedAttemptMessage('Saved locally (+5 XP)');
    } finally {
      setIsSavingAttempt(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Speaking Studio"
          subtitle="Compare your voice with native Japanese"
          rightSlot={
            <Button
              title="Listening"
              variant="outline"
              size="sm"
              pill
              leftIcon="headset"
              onPress={() => router.push('/listening')}
            />
          }
        />

        {activePrompt ? (
          <SpeechMatchStudio
            prompt={activePrompt}
            isRecording={recorder.isRecording}
            isPlayingNative={isPlaying && lastPlayedLabel === activePrompt.japanese}
            isPlayingUser={recorder.isPlayingBack}
            isComparing={isComparing}
            isAssessing={isAssessing}
            isSavingAttempt={isSavingAttempt}
            hasRecording={Boolean(recorder.recordedUri)}
            recordingDurationMs={recorder.recordingDurationMs}
            lastRecordingDurationMs={recorder.lastRecordingDurationMs}
            waveformSamples={recorder.waveformSamples}
            errorMessage={recorder.errorMessage}
            assessment={assessment}
            assessmentMessage={assessmentMessage}
            savedAttemptMessage={savedAttemptMessage}
            onPlayChunk={(chunkText) => {
              cancelCompare();
              playSample(chunkText, { slow: true });
            }}
            onPlayNative={() => {
              cancelCompare();
              playSample(activePrompt.japanese);
            }}
            onPlayNativeSlow={() => {
              cancelCompare();
              playSample(activePrompt.japanese, { slow: true });
            }}
            onPlayUser={() => {
              cancelCompare();
              stopTts();
              void recorder.playRecording();
            }}
            onCompareBoth={handleCompareBoth}
            onAssess={() => {
              void handleAssess();
            }}
            onSaveAttempt={(score) => {
              void handleSaveAttempt(score);
            }}
            onToggleRecord={() => {
              void handleToggleMic(activePrompt.id);
            }}
          />
        ) : null}

        {/* JLPT Level filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.levelFilterRow}>
          {LEVEL_FILTERS.map((level) => {
            const active = selectedLevel === level;
            return (
              <Pressable
                key={level}
                onPress={() => {
                  triggerLightImpact();
                  cancelCompare();
                  resetFeedback();
                  setSelectedLevel(level);
                  setActivePromptId(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}>
                  {level === 'ALL' ? 'All Levels' : level}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Category filter chips */}
        <View style={styles.filterRow}>
          {(
            [
              { key: 'all', label: `All (${promptList.length})` },
              { key: 'pronunciation', label: 'Pronunciation' },
              { key: 'listening', label: 'Listening' },
            ] as const
          ).map((chip) => {
            const active = filterCategory === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setFilterCategory(chip.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.list}>
          {filteredPrompts.map((prompt) => (
            <SpeakingPromptCard
              key={prompt.id}
              prompt={prompt}
              isPlaying={isPlaying && lastPlayedLabel === prompt.japanese}
              isRecordingThis={recorder.isRecording && activePrompt?.id === prompt.id}
              onListen={() => {
                cancelCompare();
                resetFeedback();
                setActivePromptId(prompt.id);
                playSample(prompt.japanese);
              }}
              onListenSlow={() => {
                cancelCompare();
                resetFeedback();
                setActivePromptId(prompt.id);
                playSample(prompt.japanese, { slow: true });
              }}
              onPracticeMic={() => {
                void handleToggleMic(prompt.id);
              }}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  levelFilterRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  filterChipText: {
    ...Typography.caption,
  },
  list: {
    gap: Spacing.md,
  },
});
