import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Button, Card, MochiMascot, ProgressBar, ScreenHeader } from '@/components/ui';
import { Layout, Palette, Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';
import {
  buildVisualQuizQuestions,
  VisualQuizItem,
  VisualQuizPack,
  VisualQuizQuestion,
} from '@/constants/visualQuizData';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { getQuizBestKey, useGamificationStore, useQuizStore } from '@/stores';
import {
  triggerErrorHaptic,
  triggerLightImpact,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from '@/utils';

const QUESTION_SECONDS = 10;
const QUESTIONS_PER_RUN = 10;

interface PackMeta {
  id: VisualQuizPack;
  title: string;
  jp: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  tintBg: string;
  tintInk: string;
}

const PACKS: PackMeta[] = [
  {
    id: 'colors',
    title: 'Color Quest',
    jp: 'いろ',
    subtitle: 'Learn 10 Japanese colors with visual cards & voiceover.',
    icon: 'color-palette',
    tintBg: Palette.redSoft,
    tintInk: Palette.redDeep,
  },
  {
    id: 'objects',
    title: 'Everyday Objects',
    jp: 'もの',
    subtitle: 'Recognize daily words, animals, food & travel items.',
    icon: 'cube',
    tintBg: Palette.skySoft,
    tintInk: Palette.skyInk,
  },
  {
    id: 'mixed',
    title: 'Mixed Challenge',
    jp: 'クイズ',
    subtitle: 'A playful blend of colors and everyday vocabulary.',
    icon: 'sparkles',
    tintBg: Palette.greenLight,
    tintInk: Palette.forest,
  },
];

type QuizPhase = 'setup' | 'playing' | 'results';

export default function VisualQuizScreen() {
  const { colors, isDark } = useColorTheme();
  const { playSample, stop: stopAudio, isPlaying } = useLessonAudio();
  const awardXp = useGamificationStore((state) => state.awardXp);
  const incrementDailyChallenge = useGamificationStore((state) => state.incrementDailyChallenge);

  const bestScores = useQuizStore((state) => state.bestScores);
  const voiceoverEnabled = useQuizStore((state) => state.voiceoverEnabled);
  const timedEnabled = useQuizStore((state) => state.timedEnabled);
  const hydrateQuiz = useQuizStore((state) => state.hydrate);
  const setVoiceoverEnabled = useQuizStore((state) => state.setVoiceoverEnabled);
  const setTimedEnabled = useQuizStore((state) => state.setTimedEnabled);
  const recordQuizResult = useQuizStore((state) => state.recordQuizResult);

  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [pack, setPack] = useState<VisualQuizPack>('colors');
  const [questions, setQuestions] = useState<VisualQuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [score, setScore] = useState(0);
  const [missedItems, setMissedItems] = useState<VisualQuizItem[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [isNewBest, setIsNewBest] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    void hydrateQuiz();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      stopAudio();
    };
  }, [hydrateQuiz, stopAudio]);

  const currentQuestion = questions[qIndex] ?? null;
  const answered = selectedId !== null || timedOut;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Speak question prompt automatically when a new question starts
  useEffect(() => {
    if (phase !== 'playing' || !currentQuestion || answered || !voiceoverEnabled) {
      return;
    }
    const speakTimer = setTimeout(() => {
      playSample('これはなんですか？');
    }, 240);
    return () => clearTimeout(speakTimer);
  }, [answered, currentQuestion, phase, playSample, voiceoverEnabled]);

  // Speak the full reveal sentence automatically after answering or timing out
  useEffect(() => {
    if (phase !== 'playing' || !currentQuestion || !answered || !voiceoverEnabled) {
      return;
    }
    const speakTimer = setTimeout(() => {
      playSample(currentQuestion.item.speechSentence);
    }, 220);
    return () => clearTimeout(speakTimer);
  }, [answered, currentQuestion, phase, playSample, voiceoverEnabled]);

  // Per-question countdown when Timed mode is enabled
  useEffect(() => {
    clearTimer();
    if (phase !== 'playing' || !currentQuestion || answered || !timedEnabled) {
      return;
    }
    setSecondsLeft(QUESTION_SECONDS);
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setTimedOut(true);
          setMissedItems((list) =>
            list.some((it) => it.id === currentQuestion.item.id)
              ? list
              : [...list, currentQuestion.item],
          );
          triggerErrorHaptic();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearTimer;
  }, [answered, clearTimer, currentQuestion, phase, timedEnabled]);

  const startQuiz = (chosenPack: VisualQuizPack) => {
    triggerLightImpact();
    const deck = buildVisualQuizQuestions(chosenPack, QUESTIONS_PER_RUN);
    setPack(chosenPack);
    setQuestions(deck);
    setQIndex(0);
    setSelectedId(null);
    setTimedOut(false);
    setScore(0);
    setMissedItems([]);
    setSecondsLeft(QUESTION_SECONDS);
    setIsNewBest(false);
    setPhase('playing');
  };

  const handleSelectOption = (option: VisualQuizItem) => {
    if (!currentQuestion || answered) {
      return;
    }
    clearTimer();
    setSelectedId(option.id);
    if (option.id === currentQuestion.item.id) {
      setScore((prev) => prev + 1);
      triggerSuccessHaptic();
    } else {
      setMissedItems((list) => [...list, currentQuestion.item]);
      triggerErrorHaptic();
    }
  };

  const handleNext = () => {
    triggerSelectionHaptic();
    stopAudio();
    if (qIndex + 1 >= questions.length) {
      const xpEarned = score * 5;
      if (xpEarned > 0) {
        awardXp(xpEarned);
        incrementDailyChallenge();
      }
      const newBest = recordQuizResult(pack, timedEnabled, score);
      setIsNewBest(newBest);
      setPhase('results');
      return;
    }
    setSelectedId(null);
    setTimedOut(false);
    setQIndex((prev) => prev + 1);
  };

  const handleToggleVoiceover = () => {
    triggerSelectionHaptic();
    const next = !voiceoverEnabled;
    setVoiceoverEnabled(next);
    if (!next) {
      stopAudio();
    }
  };

  const renderSetup = () => (
    <>
      <ScreenHeader
        title="Visual Quiz"
        subtitle="Colors, objects & voiced sentences"
        showBack
      />

      <Card variant="warm" elevated={false} padding={Spacing.md}>
        <MochiMascot
          size={56}
          mood="happy"
          speechBubble="See the picture, hear the Japanese, and pick the match!"
        />
      </Card>

      {/* Mode & Voiceover toggles */}
      <View style={styles.toggleBar}>
        <Pressable
          onPress={() => {
            triggerSelectionHaptic();
            setTimedEnabled(!timedEnabled);
          }}
          accessibilityRole="button"
          style={[
            styles.modeChip,
            {
              backgroundColor: timedEnabled ? colors.primarySoft : colors.surface,
              borderColor: timedEnabled ? colors.primaryBright : colors.borderStrong,
            },
          ]}>
          <Ionicons
            name={timedEnabled ? 'timer' : 'timer-outline'}
            size={18}
            color={timedEnabled ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.modeChipText,
              { color: timedEnabled ? colors.primary : colors.textSecondary },
            ]}>
            {timedEnabled ? `Timed (${QUESTION_SECONDS}s/q)` : 'Untimed'}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleToggleVoiceover}
          accessibilityRole="button"
          style={[
            styles.modeChip,
            {
              backgroundColor: voiceoverEnabled ? colors.primarySoft : colors.surface,
              borderColor: voiceoverEnabled ? colors.primaryBright : colors.borderStrong,
            },
          ]}>
          <Ionicons
            name={voiceoverEnabled ? 'volume-high' : 'volume-mute'}
            size={18}
            color={voiceoverEnabled ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.modeChipText,
              { color: voiceoverEnabled ? colors.primary : colors.textSecondary },
            ]}>
            {voiceoverEnabled ? 'Voiceover On' : 'Voiceover Off'}
          </Text>
        </Pressable>
      </View>

      {/* Pack cards */}
      <View style={styles.packList}>
        {PACKS.map((meta) => {
          const best = bestScores[getQuizBestKey(meta.id, timedEnabled)];
          return (
            <Card
              key={meta.id}
              onPress={() => startQuiz(meta.id)}
              padding={Spacing.md}
              style={styles.packCard}>
              <View style={styles.packTop}>
                <View style={[styles.packIcon, { backgroundColor: meta.tintBg }]}>
                  <Ionicons name={meta.icon} size={24} color={meta.tintInk} />
                </View>
                <View style={styles.packMetaRight}>
                  {typeof best === 'number' ? (
                    <Badge label={`Best ${best}/${QUESTIONS_PER_RUN}`} tone="highlight" />
                  ) : null}
                  <Text style={[styles.packJp, { color: meta.tintInk }]}>{meta.jp}</Text>
                </View>
              </View>
              <Text style={[styles.packTitle, { color: colors.text }]}>{meta.title}</Text>
              <Text style={[styles.packSub, { color: colors.textSecondary }]}>
                {meta.subtitle}
              </Text>
              <View style={styles.packFooter}>
                <Text style={[styles.startLabel, { color: colors.primary }]}>Start Quiz</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.primary} />
              </View>
            </Card>
          );
        })}
      </View>
    </>
  );

  const renderPlaying = () => {
    if (!currentQuestion) {
      return null;
    }
    const { item, options } = currentQuestion;
    const isCorrectSelection = selectedId === item.id;
    const progressRatio = timedEnabled
      ? Math.max(0, secondsLeft / QUESTION_SECONDS)
      : (qIndex + (answered ? 1 : 0)) / Math.max(1, questions.length);
    const barColor =
      timedEnabled && !answered
        ? secondsLeft <= 3
          ? Palette.red
          : secondsLeft <= 6
            ? Palette.yellow
            : Palette.green
        : Palette.green;

    const showFurigana = item.kanji !== item.kana;

    return (
      <>
        {/* Top Quiz Bar */}
        <View style={styles.quizTopBar}>
          <Pressable
            onPress={() => {
              clearTimer();
              stopAudio();
              setPhase('setup');
            }}
            accessibilityRole="button"
            accessibilityLabel="Exit quiz"
            style={[
              styles.roundBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="close" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.quizMetaCenter}>
            <Text style={[styles.qCounter, { color: colors.textSecondary }]}>
              Question {qIndex + 1} / {questions.length}
            </Text>
            <View style={styles.scoreRow}>
              <Badge label={`${score} pts`} tone="primary" icon="star" />
              {timedEnabled && !answered ? (
                <Badge
                  label={`${secondsLeft}s`}
                  tone={secondsLeft <= 3 ? 'accent' : 'neutral'}
                  icon="timer-outline"
                />
              ) : null}
            </View>
          </View>

          <Pressable
            onPress={handleToggleVoiceover}
            accessibilityRole="button"
            accessibilityLabel={voiceoverEnabled ? 'Mute voiceover' : 'Enable voiceover'}
            style={[
              styles.roundBtn,
              {
                backgroundColor: voiceoverEnabled ? colors.primarySoft : colors.surface,
                borderColor: voiceoverEnabled ? colors.primaryBright : colors.border,
              },
            ]}>
            <Ionicons
              name={voiceoverEnabled ? 'volume-high' : 'volume-mute'}
              size={20}
              color={voiceoverEnabled ? colors.primary : colors.textMuted}
            />
          </Pressable>
        </View>

        {/* Timer / Progress Bar */}
        <ProgressBar
          progress={progressRatio}
          color={barColor}
          height={10}
          accessibilityLabel={timedEnabled ? 'Time remaining' : 'Quiz progress'}
        />

        {/* Prompt Header */}
        <View style={styles.promptBlock}>
          <Pressable
            onPress={() => playSample('これはなんですか？')}
            style={styles.promptAudioRow}
            accessibilityRole="button"
            accessibilityLabel="Replay question audio">
            <Text style={[styles.promptJp, { color: colors.textSecondary }]}>
              これはなんですか？
            </Text>
            <Ionicons
              name={isPlaying ? 'volume-high' : 'volume-medium-outline'}
              size={18}
              color={colors.primary}
            />
          </Pressable>
          <Text style={[styles.promptEn, { color: colors.text }]}>{item.english}</Text>
        </View>

        {/* Visual Illustration Card */}
        <View
          style={[
            styles.visualCard,
            Shadows.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          {item.swatchHex ? (
            <View style={styles.swatchWrap}>
              <View
                style={[
                  styles.colorCard,
                  Shadows.soft,
                  {
                    backgroundColor: item.swatchHex,
                    borderColor:
                      item.id === 'col-white'
                        ? colors.borderStrong
                        : item.id === 'col-black'
                          ? isDark
                            ? 'rgba(255,255,255,0.28)'
                            : 'rgba(0,0,0,0.18)'
                          : 'rgba(0,0,0,0.08)',
                  },
                ]}
              />
            </View>
          ) : (
            <Text style={styles.objectEmoji} accessibilityLabel={item.english}>
              {item.emoji}
            </Text>
          )}
        </View>

        {/* 3 Multiple-Choice Buttons */}
        <View style={styles.optionsList}>
          {options.map((opt) => {
            const isPicked = selectedId === opt.id;
            const isRight = opt.id === item.id;

            let bg: string = colors.surface;
            let border: string = colors.borderStrong;
            let textColor: string = colors.text;

            if (answered) {
              if (isRight) {
                bg = isDark ? '#193D28' : Palette.greenLight;
                border = Palette.green;
                textColor = isDark ? '#8AF0A6' : Palette.forestDark;
              } else if (isPicked && !isRight) {
                bg = isDark ? '#3F1F1D' : Palette.redSoft;
                border = Palette.red;
                textColor = isDark ? '#FF9F96' : Palette.redDeep;
              }
            }

            return (
              <Pressable
                key={opt.id}
                disabled={answered}
                onPress={() => handleSelectOption(opt)}
                accessibilityRole="button"
                accessibilityLabel={`${opt.kana}, ${opt.romaji}`}
                style={({ pressed }) => [
                  styles.optionBtn,
                  Shadows.soft,
                  {
                    backgroundColor: bg,
                    borderColor: border,
                    opacity: pressed && !answered ? 0.85 : 1,
                  },
                ]}>
                <Text style={[styles.optionLabel, { color: textColor }]}>
                  {opt.kana}{' '}
                  <Text style={[styles.optionRomaji, { color: answered && (isRight || isPicked) ? textColor : colors.textSecondary }]}>
                    ({opt.romaji})
                  </Text>
                </Text>
                {answered && isRight ? (
                  <Ionicons name="checkmark-circle" size={22} color={Palette.green} />
                ) : answered && isPicked && !isRight ? (
                  <Ionicons name="close-circle" size={22} color={Palette.red} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {/* Sentence Reveal Card */}
        {answered ? (
          <Card
            padding={Spacing.md}
            style={[
              styles.revealCard,
              {
                backgroundColor: isCorrectSelection
                  ? colors.primarySoft
                  : isDark
                    ? '#232825'
                    : colors.surfaceWarm,
                borderColor: isCorrectSelection ? Palette.green : colors.borderStrong,
              },
            ]}>
            <View style={styles.revealTop}>
              <Badge
                label={
                  timedOut
                    ? "Time's up!"
                    : isCorrectSelection
                      ? 'Correct! +5 XP'
                      : 'Nice try!'
                }
                tone={isCorrectSelection ? 'primary' : 'accent'}
              />
              <Pressable
                onPress={() => playSample(item.speechSentence)}
                accessibilityRole="button"
                accessibilityLabel="Listen to full sentence"
                style={[styles.replayPill, { backgroundColor: colors.surface }]}>
                <Ionicons name="volume-high" size={16} color={colors.primary} />
                <Text style={[styles.replayText, { color: colors.primary }]}>Listen</Text>
              </Pressable>
            </View>

            <View style={styles.sentenceRow}>
              <Text style={[styles.sentencePart, { color: colors.text }]}>これは </Text>
              <View style={styles.rubyWord}>
                {showFurigana ? (
                  <Text style={[styles.furigana, { color: item.accentColor }]}>
                    {item.kana}
                  </Text>
                ) : null}
                <Text style={[styles.sentenceHighlight, { color: item.accentColor }]}>
                  {item.kanji}
                </Text>
              </View>
              <Text style={[styles.sentencePart, { color: colors.text }]}> です</Text>
            </View>

            <Text style={[styles.sentenceRomaji, { color: colors.textSecondary }]}>
              Kore wa{' '}
              <Text style={{ color: colors.primary, fontWeight: '800' }}>{item.romaji}</Text>{' '}
              desu.
            </Text>
            <Text style={[styles.sentenceEn, { color: colors.textMuted }]}>
              This is {item.english.toLowerCase()}.
            </Text>

            <Button
              title={qIndex + 1 >= questions.length ? 'See Results' : 'Next Question'}
              variant="primary"
              pill
              fullWidth
              rightIcon="arrow-forward"
              onPress={handleNext}
              style={styles.nextBtn}
            />
          </Card>
        ) : null}
      </>
    );
  };

  const renderResults = () => {
    const total = questions.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
    const xpEarned = score * 5;

    return (
      <>
        <View style={styles.resultsHero}>
          <MochiMascot size={108} mood="cheering" />
          <Text style={[styles.resultsTitle, { color: colors.text }]}>Quiz Complete!</Text>
          {isNewBest ? <Badge label="New Best Score!" tone="highlight" icon="trophy" /> : null}
        </View>

        <View style={styles.statsRow}>
          <Card padding={Spacing.md} style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {score}/{total}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Score</Text>
          </Card>
          <Card padding={Spacing.md} style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.info }]}>{accuracy}%</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Accuracy</Text>
          </Card>
          <Card padding={Spacing.md} style={styles.statCard}>
            <Text style={[styles.statValue, { color: Palette.yellowDeep }]}>+{xpEarned}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>XP</Text>
          </Card>
        </View>

        {missedItems.length > 0 ? (
          <Card padding={Spacing.md} style={styles.missedCard}>
            <Text style={[styles.missedTitle, { color: colors.text }]}>Words to Review</Text>
            {missedItems.map((it) => (
              <Pressable
                key={it.id}
                onPress={() => playSample(it.speechSentence)}
                style={[styles.missedRow, { borderBottomColor: colors.border }]}>
                <View style={styles.missedLeft}>
                  <Text style={[styles.missedJp, { color: colors.text }]}>
                    {it.kanji}{' '}
                    <Text style={[styles.missedSub, { color: colors.textSecondary }]}>
                      ({it.kana} · {it.romaji})
                    </Text>
                  </Text>
                  <Text style={[styles.missedEn, { color: colors.textMuted }]}>{it.english}</Text>
                </View>
                <Ionicons name="volume-medium-outline" size={20} color={colors.primary} />
              </Pressable>
            ))}
          </Card>
        ) : null}

        <View style={styles.resultsActions}>
          <Button
            title="Play Again"
            variant="primary"
            pill
            fullWidth
            leftIcon="refresh"
            onPress={() => startQuiz(pack)}
          />
          <Button
            title="Choose Another Pack"
            variant="outline"
            pill
            fullWidth
            onPress={() => setPhase('setup')}
          />
          <Button
            title="Back to Practice Hub"
            variant="ghost"
            pill
            fullWidth
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)/practice');
              }
            }}
          />
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {phase === 'setup'
          ? renderSetup()
          : phase === 'playing'
            ? renderPlaying()
            : renderResults()}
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
  toggleBar: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  modeChip: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
  },
  modeChipText: {
    ...Typography.caption,
  },
  packList: {
    gap: Spacing.md,
  },
  packCard: {
    gap: Spacing.sm,
  },
  packTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  packIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  packMetaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  packJp: {
    ...Typography.label,
    fontWeight: '800',
  },
  packTitle: {
    ...Typography.h3,
  },
  packSub: {
    ...Typography.label,
    fontWeight: '400',
  },
  packFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  startLabel: {
    ...Typography.caption,
  },
  quizTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizMetaCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  qCounter: {
    ...Typography.caption,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  promptBlock: {
    alignItems: 'center',
    gap: 4,
  },
  promptAudioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  promptJp: {
    ...Typography.bodyBold,
    fontSize: 16,
  },
  promptEn: {
    ...Typography.display,
    fontSize: 34,
    lineHeight: 42,
    textAlign: 'center',
  },
  visualCard: {
    width: '100%',
    height: 176,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorCard: {
    width: 112,
    height: 126,
    borderRadius: Radius.xl,
    borderWidth: 2,
  },
  objectEmoji: {
    fontSize: 88,
    lineHeight: 108,
  },
  optionsList: {
    gap: Spacing.sm + 2,
  },
  optionBtn: {
    minHeight: 56,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLabel: {
    ...Typography.h3,
    fontSize: 19,
  },
  optionRomaji: {
    ...Typography.body,
    fontSize: 16,
  },
  revealCard: {
    borderWidth: 1.5,
    gap: Spacing.xs + 2,
    alignItems: 'center',
  },
  revealTop: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  replayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  replayText: {
    ...Typography.caption,
  },
  sentenceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginTop: Spacing.xs,
  },
  sentencePart: {
    ...Typography.h1,
    fontSize: 25,
    lineHeight: 34,
  },
  rubyWord: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  furigana: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  sentenceHighlight: {
    ...Typography.h1,
    fontSize: 27,
    lineHeight: 34,
  },
  sentenceRomaji: {
    ...Typography.body,
    textAlign: 'center',
  },
  sentenceEn: {
    ...Typography.label,
    fontWeight: '400',
    textAlign: 'center',
  },
  nextBtn: {
    marginTop: Spacing.sm,
  },
  resultsHero: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.md,
  },
  resultsTitle: {
    ...Typography.display,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    ...Typography.h1,
  },
  statLabel: {
    ...Typography.caption,
  },
  missedCard: {
    gap: Spacing.sm,
  },
  missedTitle: {
    ...Typography.h3,
  },
  missedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  missedLeft: {
    flex: 1,
  },
  missedJp: {
    ...Typography.bodyBold,
  },
  missedSub: {
    ...Typography.caption,
    fontWeight: '400',
  },
  missedEn: {
    ...Typography.caption,
  },
  resultsActions: {
    gap: Spacing.sm,
  },
});
