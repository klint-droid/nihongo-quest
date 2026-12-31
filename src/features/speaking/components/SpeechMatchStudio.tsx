import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, ProgressBar } from '@/components/ui';
import { FontFamily, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { evaluateRhythmMatch, resampleWaveform } from '@/features/speaking/rhythmMatcher';
import { useColorTheme } from '@/hooks/useColorTheme';
import { SpeakingAssessmentResult } from '@/services/api/speakingApi';
import { SpeakingPrompt } from '@/types/learning';
import { triggerSelectionHaptic } from '@/utils/haptics';

export interface SpeechMatchStudioProps {
  prompt: SpeakingPrompt;
  isRecording: boolean;
  isPlayingNative: boolean;
  isPlayingUser: boolean;
  isComparing: boolean;
  isAssessing: boolean;
  isSavingAttempt: boolean;
  hasRecording: boolean;
  recordingDurationMs: number;
  lastRecordingDurationMs: number;
  waveformSamples: number[];
  errorMessage: string | null;
  assessment: SpeakingAssessmentResult | null;
  assessmentMessage: string | null;
  savedAttemptMessage: string | null;
  onPlayChunk: (text: string) => void;
  onPlayNative: () => void;
  onPlayNativeSlow: () => void;
  onPlayUser: () => void;
  onCompareBoth: () => void;
  onAssess: () => void;
  onSaveAttempt: (pacingScore: number) => void;
  onToggleRecord: () => void;
}

function formatSeconds(ms: number): string {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

function WaveformStrip({
  bars,
  activeColor,
  inactiveColor,
  dimmed = false,
}: {
  bars: number[];
  activeColor: string;
  inactiveColor: string;
  dimmed?: boolean;
}) {
  return (
    <View style={styles.waveRow}>
      {bars.map((level, index) => {
        const barHeight = Math.round(8 + Math.max(0.12, Math.min(1, level)) * 28);
        return (
          <View
            key={`bar-${index}`}
            style={[
              styles.waveBar,
              {
                height: barHeight,
                backgroundColor: dimmed ? inactiveColor : activeColor,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

/**
 * Expanded "Native vs. You" speaking match panel inside Speaking Studio.
 * Uses real microphone metering waveforms and duration comparison from `expo-audio`
 * with honest Rhythm & Pacing labels (no fake phoneme accuracy scores).
 */
export function SpeechMatchStudio({
  prompt,
  isRecording,
  isPlayingNative,
  isPlayingUser,
  isComparing,
  isAssessing,
  isSavingAttempt,
  hasRecording,
  recordingDurationMs,
  lastRecordingDurationMs,
  waveformSamples,
  errorMessage,
  assessment,
  assessmentMessage,
  savedAttemptMessage,
  onPlayChunk,
  onPlayNative,
  onPlayNativeSlow,
  onPlayUser,
  onCompareBoth,
  onAssess,
  onSaveAttempt,
  onToggleRecord,
}: SpeechMatchStudioProps) {
  const { colors } = useColorTheme();

  const userBars = resampleWaveform(waveformSamples, 18);
  const rhythmResult =
    hasRecording && !isRecording
      ? evaluateRhythmMatch(lastRecordingDurationMs, prompt.targetDurationMs)
      : null;

  const verdictTone =
    rhythmResult?.verdict === 'great_pace'
      ? { bg: Palette.greenLight, fg: Palette.forest, bar: Palette.green }
      : rhythmResult?.verdict === 'too_short'
        ? { bg: Palette.redSoft, fg: Palette.redDeep, bar: Palette.red }
        : { bg: Palette.yellowSoft, fg: Palette.yellowDeep, bar: '#E8B325' };

  return (
    <Card padding={Spacing.lg} style={styles.studioCard}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Badge label="Native vs. You" tone="forest" icon="git-compare-outline" />
          <Text style={[styles.englishSub, { color: colors.textSecondary }]}>
            {prompt.english}
          </Text>
        </View>
        <View style={[styles.durationTag, { backgroundColor: colors.surfaceWarm }]}>
          <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
          <Text style={[styles.durationTagText, { color: colors.textSecondary }]}>
            Target {formatSeconds(prompt.targetDurationMs)}
          </Text>
        </View>
      </View>

      {/* Tappable Japanese word/chunk chips */}
      <View style={styles.chunksSection}>
        <Text style={[styles.microLabel, { color: colors.textMuted }]}>
          TAP ANY CHUNK TO HEAR IT
        </Text>
        <View style={styles.chunksRow}>
          {prompt.chunks.map((chunk, idx) => {
            const matchedScore = assessment?.chunks.find(
              (item) => item.text.includes(chunk.text) || chunk.text.includes(item.text),
            );
            const chipColors =
              matchedScore?.status === 'matched'
                ? { bg: Palette.greenLight, fg: Palette.forest, border: Palette.green }
                : matchedScore?.status === 'close'
                  ? { bg: Palette.yellowSoft, fg: Palette.yellowDeep, border: '#E8B325' }
                  : matchedScore?.status === 'missed'
                    ? { bg: Palette.redSoft, fg: Palette.redDeep, border: Palette.red }
                    : { bg: colors.primarySoft, fg: colors.primary, border: 'rgba(36, 92, 70, 0.14)' };

            return (
              <Pressable
                key={`${prompt.id}-chunk-${idx}`}
                onPress={() => {
                  triggerSelectionHaptic();
                  onPlayChunk(chunk.text);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Listen to ${chunk.text}, ${chunk.meaning}`}
                style={({ pressed }) => [
                  styles.chunkChip,
                  {
                    backgroundColor: chipColors.bg,
                    borderColor: chipColors.border,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}>
                <Text style={[styles.chunkJp, { color: chipColors.fg }]}>{chunk.text}</Text>
                <Text style={[styles.chunkRomaji, { color: colors.textSecondary }]}>
                  {matchedScore ? `${matchedScore.score}%` : chunk.romaji}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Dual Comparison Tracks */}
      <View style={styles.tracksWrap}>
        {/* Track 1: Native Speaker */}
        <View
          style={[
            styles.trackCard,
            {
              backgroundColor: colors.surfaceWarm,
              borderColor: isPlayingNative ? colors.primaryBright : 'transparent',
            },
          ]}>
          <View style={styles.trackTop}>
            <View style={styles.trackLabelRow}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text style={[styles.trackLabel, { color: colors.text }]}>Native Speaker</Text>
            </View>
            <View style={styles.miniActions}>
              <Pressable
                onPress={onPlayNativeSlow}
                accessibilityRole="button"
                accessibilityLabel="Play native audio slowly"
                style={[styles.miniPill, { backgroundColor: colors.surface }]}>
                <Text style={[styles.miniPillText, { color: colors.text }]}>0.6x</Text>
              </Pressable>
              <Pressable
                onPress={onPlayNative}
                accessibilityRole="button"
                accessibilityLabel="Play native audio"
                style={[
                  styles.miniCircle,
                  { backgroundColor: isPlayingNative ? colors.primary : colors.surface },
                ]}>
                <Ionicons
                  name={isPlayingNative ? 'volume-high' : 'play'}
                  size={15}
                  color={isPlayingNative ? '#FFFFFF' : colors.primary}
                />
              </Pressable>
            </View>
          </View>
          <WaveformStrip
            bars={prompt.referenceWave}
            activeColor={isPlayingNative ? Palette.forest : Palette.green}
            inactiveColor={colors.borderStrong}
          />
        </View>

        {/* Track 2: Your Voice */}
        <View
          style={[
            styles.trackCard,
            {
              backgroundColor: isRecording
                ? colors.accentSoft
                : isPlayingUser
                  ? colors.infoSoft
                  : colors.surfaceWarm,
              borderColor: isRecording
                ? colors.accentBright
                : isPlayingUser
                  ? colors.info
                  : 'transparent',
            },
          ]}>
          <View style={styles.trackTop}>
            <View style={styles.trackLabelRow}>
              <Ionicons
                name={isRecording ? 'radio-button-on' : 'mic'}
                size={14}
                color={isRecording ? colors.accentBright : colors.textSecondary}
              />
              <Text style={[styles.trackLabel, { color: colors.text }]}>
                {isRecording
                  ? `Recording ${formatSeconds(recordingDurationMs)}`
                  : hasRecording
                    ? `Your Voice (${formatSeconds(lastRecordingDurationMs)})`
                    : 'Your Voice'}
              </Text>
            </View>
            {hasRecording && !isRecording ? (
              <Pressable
                onPress={onPlayUser}
                accessibilityRole="button"
                accessibilityLabel="Play your recorded voice"
                style={[
                  styles.miniCircle,
                  { backgroundColor: isPlayingUser ? colors.info : colors.surface },
                ]}>
                <Ionicons
                  name={isPlayingUser ? 'volume-high' : 'play'}
                  size={15}
                  color={isPlayingUser ? '#FFFFFF' : colors.info}
                />
              </Pressable>
            ) : null}
          </View>
          <WaveformStrip
            bars={userBars}
            activeColor={isRecording ? Palette.red : Palette.forest}
            inactiveColor={colors.borderStrong}
            dimmed={!isRecording && !hasRecording}
          />
        </View>
      </View>

      {errorMessage ? (
        <View style={[styles.errorRow, { backgroundColor: colors.errorSoft }]}>
          <Ionicons name="alert-circle" size={16} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error }]}>{errorMessage}</Text>
        </View>
      ) : null}

      {/* Real Groq Whisper Pronunciation Score card */}
      {assessment ? (() => {
        const scoreTone =
          assessment.overallScore >= 80
            ? {
                bg: Palette.greenLight,
                fg: Palette.forest,
                bar: Palette.green,
                verdict: 'Great pronunciation!',
              }
            : assessment.overallScore >= 50
              ? {
                  bg: Palette.yellowSoft,
                  fg: Palette.yellowDeep,
                  bar: '#E8B325',
                  verdict: 'Getting close!',
                }
              : {
                  bg: Palette.redSoft,
                  fg: Palette.redDeep,
                  bar: Palette.red,
                  verdict: 'Try again slowly',
                };

        return (
          <View style={[styles.resultBox, { backgroundColor: scoreTone.bg }]}>
            <View style={styles.resultTop}>
              <View style={styles.resultTitleCol}>
                <Text style={[styles.microLabel, { color: scoreTone.fg }]}>
                  PRONUNCIATION SCORE
                </Text>
                <Text style={[styles.verdictTitle, { color: scoreTone.fg }]}>
                  {scoreTone.verdict}
                </Text>
              </View>
              <View style={[styles.scoreBadge, { backgroundColor: '#FFFFFF' }]}>
                <Text style={[styles.scoreBig, { color: scoreTone.fg }]}>
                  {assessment.overallScore}%
                </Text>
              </View>
            </View>

            <ProgressBar
              progress={assessment.overallScore / 100}
              color={scoreTone.bar}
              trackColor="rgba(255,255,255,0.8)"
              height={8}
            />

            <View style={styles.metricsRow}>
              <View style={styles.metricPill}>
                <Text style={styles.metricLabel}>Accuracy</Text>
                <Text style={[styles.metricValue, { color: scoreTone.fg }]}>
                  {assessment.accuracyScore}%
                </Text>
              </View>
              <View style={styles.metricPill}>
                <Text style={styles.metricLabel}>Fluency</Text>
                <Text style={[styles.metricValue, { color: scoreTone.fg }]}>
                  {assessment.fluencyScore}%
                </Text>
              </View>
            </View>

            {assessment.heardText ? (
              <View style={styles.heardCard}>
                <Text style={styles.heardLabel}>HEARD</Text>
                <Text style={styles.heardValue}>{assessment.heardText}</Text>
              </View>
            ) : null}

            <Text style={[styles.apiNote, { color: scoreTone.fg }]}>
              Saved to your profile (+{assessment.xpAwarded} XP)
            </Text>
          </View>
        );
      })() : null}

      {/* Rhythm & Pacing Summary (shown after recording) */}
      {rhythmResult && !assessment ? (
        <View style={[styles.resultBox, { backgroundColor: verdictTone.bg }]}>
          <View style={styles.resultTop}>
            <View style={styles.resultTitleCol}>
              <Text style={[styles.microLabel, { color: verdictTone.fg }]}>
                RHYTHM &amp; PACING CHECK
              </Text>
              <Text style={[styles.verdictTitle, { color: verdictTone.fg }]}>
                {rhythmResult.verdictLabel}
              </Text>
            </View>
            <View style={[styles.scoreBadge, { backgroundColor: '#FFFFFF' }]}>
              <Text style={[styles.scoreBig, { color: verdictTone.fg }]}>
                {rhythmResult.pacingScore}%
              </Text>
            </View>
          </View>
          <ProgressBar
            progress={rhythmResult.pacingScore / 100}
            color={verdictTone.bar}
            trackColor="rgba(255,255,255,0.8)"
            height={8}
          />
          <Text style={[styles.feedbackTip, { color: Palette.ink }]}>
            {rhythmResult.feedbackTip}
          </Text>
          {assessmentMessage ? (
            <Text style={[styles.apiNote, { color: Palette.redDeep }]}>{assessmentMessage}</Text>
          ) : null}
          <Button
            title={savedAttemptMessage ?? 'Save Practice (+5 XP)'}
            variant="white"
            size="sm"
            pill
            loading={isSavingAttempt}
            disabled={Boolean(savedAttemptMessage)}
            leftIcon={savedAttemptMessage ? 'checkmark-circle' : 'star'}
            onPress={() => onSaveAttempt(rhythmResult.pacingScore)}
          />
        </View>
      ) : null}

      {/* Primary Studio Actions */}
      <View style={styles.controlsRow}>
        <Button
          title={isRecording ? 'Stop' : hasRecording ? 'Re-record' : 'Record Voice'}
          variant={isRecording ? 'accent' : 'primary'}
          size="md"
          pill
          leftIcon={isRecording ? 'stop' : 'mic'}
          onPress={onToggleRecord}
          style={styles.controlFlex}
        />
        {hasRecording && !isRecording ? (
          <Button
            title={isComparing ? 'Comparing...' : 'Compare Both'}
            variant="info"
            size="md"
            pill
            leftIcon="git-compare"
            disabled={isComparing}
            onPress={onCompareBoth}
            style={styles.controlFlex}
          />
        ) : (
          <Button
            title="Hear Native"
            variant="outline"
            size="md"
            pill
            leftIcon="volume-medium"
            onPress={onPlayNative}
            style={styles.controlFlex}
          />
        )}
      </View>

      {hasRecording && !isRecording ? (
        <Button
          title="Score Pronunciation (AI)"
          variant="secondary"
          size="md"
          pill
          loading={isAssessing}
          leftIcon="sparkles"
          onPress={onAssess}
          fullWidth
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  studioCard: {
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  englishSub: {
    ...Typography.label,
  },
  durationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  durationTagText: {
    ...Typography.caption,
    fontSize: 11,
  },
  chunksSection: {
    gap: 6,
  },
  microLabel: {
    ...Typography.caption,
    fontSize: 10.5,
    letterSpacing: 0.6,
  },
  chunksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  chunkChip: {
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    alignItems: 'center',
  },
  chunkJp: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    lineHeight: 21,
  },
  chunkRomaji: {
    ...Typography.caption,
    fontSize: 10.5,
    fontFamily: Typography.label.fontFamily,
  },
  tracksWrap: {
    gap: Spacing.sm,
  },
  trackCard: {
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  trackTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trackLabel: {
    ...Typography.caption,
    fontSize: 12.5,
  },
  miniActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniPill: {
    paddingHorizontal: 10,
    height: 30,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniPillText: {
    ...Typography.caption,
    fontSize: 11,
  },
  miniCircle: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 38,
    gap: 3,
  },
  waveBar: {
    flex: 1,
    borderRadius: Radius.pill,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  errorText: {
    ...Typography.caption,
    flex: 1,
  },
  resultBox: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  resultTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  resultTitleCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  verdictTitle: {
    ...Typography.h3,
  },
  scoreBadge: {
    flexShrink: 0,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreBig: {
    fontFamily: FontFamily.extraBold,
    fontSize: 20,
    lineHeight: 24,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  metricPill: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricLabel: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
    color: Palette.inkSecondary,
  },
  metricValue: {
    ...Typography.bodyBold,
    fontSize: 15,
  },
  heardCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: 2,
  },
  heardLabel: {
    ...Typography.caption,
    fontSize: 10,
    letterSpacing: 0.6,
    color: Palette.inkMuted,
  },
  heardValue: {
    ...Typography.bodyBold,
    color: Palette.ink,
  },
  feedbackTip: {
    ...Typography.label,
  },
  apiNote: {
    ...Typography.caption,
    fontSize: 11,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  controlFlex: {
    flex: 1,
  },
});
