import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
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
  ScreenHeader,
} from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme, useLessonAudio } from '@/hooks';
import { contentApi } from '@/services/api/contentApi';
import { JlptLevel } from '@/types/learning';
import { extractErrorMessage, triggerLightImpact } from '@/utils';

const LEVEL_FILTERS: ReadonlyArray<'ALL' | JlptLevel> = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

export default function ReadingScreen() {
  const { colors } = useColorTheme();
  const { playSample, isPlaying, stop } = useLessonAudio();

  const [selectedFilter, setSelectedFilter] = useState<'ALL' | JlptLevel>('ALL');
  const [selectedPassageId, setSelectedPassageId] = useState<string | null>(null);
  const [showKana, setShowKana] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const apiLevel = selectedFilter === 'ALL' ? undefined : selectedFilter;
  const { data: passages, isLoading, error, refetch } = useQuery({
    queryKey: ['reading', selectedFilter],
    queryFn: () => contentApi.getReadingPassages(apiLevel),
  });

  const activePassage =
    passages?.find((item) => item.id === selectedPassageId) ?? passages?.[0] ?? null;

  const resetView = () => {
    stop();
    setShowKana(false);
    setShowTranslation(false);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Reading Practice"
          subtitle="Short JLPT passages with comprehension checks"
          showBack
        />

        {/* JLPT Level Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}>
          {LEVEL_FILTERS.map((level) => {
            const active = selectedFilter === level;
            return (
              <Pressable
                key={level}
                onPress={() => {
                  triggerLightImpact();
                  resetView();
                  setSelectedFilter(level);
                  setSelectedPassageId(null);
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
                  {level === 'ALL' ? 'All Levels' : level}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {isLoading ? (
          <LoadingState message="Loading reading passages..." />
        ) : error ? (
          <ErrorState
            message={extractErrorMessage(error, 'Could not load reading passages.')}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : !activePassage || !passages || passages.length === 0 ? (
          <EmptyState
            title={`No ${selectedFilter} passages yet`}
            description="Try another JLPT level while more reading passages are added."
          />
        ) : (
          <>
            {/* Passage Selector Strip */}
            {passages.length > 1 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.selectorRow}>
                {passages.map((item) => {
                  const selected = item.id === activePassage.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        triggerLightImpact();
                        resetView();
                        setSelectedPassageId(item.id);
                      }}
                      style={[
                        styles.passageTab,
                        {
                          backgroundColor: selected ? Palette.greenLight : colors.surface,
                          borderColor: selected ? colors.primary : colors.border,
                        },
                      ]}>
                      <Badge label={item.jlptLevel} tone={selected ? 'primary' : 'neutral'} />
                      <Text
                        style={[
                          styles.passageTabTitle,
                          { color: selected ? Palette.forest : colors.text },
                        ]}
                        numberOfLines={1}>
                        {item.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : null}

            {/* Main Editorial Reading Card */}
            <Card padding={Spacing.lg} style={[styles.readingCard, { borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <Badge label={`JLPT ${activePassage.jlptLevel}`} tone="forest" />
                <Text style={[styles.metaText, { color: colors.textMuted }]}>
                  {activePassage.estimatedMinutes} min read
                </Text>
              </View>

              <View style={styles.titleBlock}>
                <Text style={[styles.jpTitle, { color: colors.primary }]}>
                  {activePassage.japaneseTitle}
                </Text>
                <Text style={[styles.enTitle, { color: colors.text }]}>{activePassage.title}</Text>
              </View>

              <Text style={[styles.passageBody, { color: colors.text }]}>
                {showKana ? activePassage.bodyKana : activePassage.bodyJapanese}
              </Text>

              {showTranslation ? (
                <View style={[styles.translationBox, { backgroundColor: colors.surfaceWarm }]}>
                  <Text style={[styles.translationLabel, { color: colors.textMuted }]}>
                    ENGLISH TRANSLATION
                  </Text>
                  <Text style={[styles.translationText, { color: colors.textSecondary }]}>
                    {activePassage.translation}
                  </Text>
                </View>
              ) : null}

              <View style={styles.controlRow}>
                <Button
                  title={isPlaying ? 'Stop' : 'Listen'}
                  variant="primary"
                  size="sm"
                  pill
                  leftIcon={isPlaying ? 'stop' : 'volume-high'}
                  onPress={() => {
                    if (isPlaying) {
                      stop();
                    } else {
                      playSample(activePassage.bodyJapanese, { slow: activePassage.jlptLevel === 'N5' || activePassage.jlptLevel === 'N4' });
                    }
                  }}
                />
                <Button
                  title={showKana ? 'Show Kanji' : 'Kana Aid'}
                  variant="outline"
                  size="sm"
                  pill
                  onPress={() => setShowKana((prev) => !prev)}
                />
                <Button
                  title={showTranslation ? 'Hide EN' : 'Translate'}
                  variant="outline"
                  size="sm"
                  pill
                  onPress={() => setShowTranslation((prev) => !prev)}
                />
              </View>
            </Card>

            {/* Key Vocabulary */}
            {activePassage.keyVocab.length > 0 ? (
              <Card padding={Spacing.md} style={styles.vocabCard}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Key Vocabulary</Text>
                <View style={styles.vocabList}>
                  {activePassage.keyVocab.map((item, idx) => (
                    <Pressable
                      key={`${activePassage.id}-v-${idx}`}
                      onPress={() => playSample(item.reading)}
                      style={[styles.vocabChip, { backgroundColor: colors.surfaceWarm }]}>
                      <Text style={[styles.vocabWord, { color: colors.text }]}>{item.word}</Text>
                      <Text style={[styles.vocabReading, { color: colors.primary }]}>
                        {item.reading}
                      </Text>
                      <Text style={[styles.vocabMeaning, { color: colors.textSecondary }]}>
                        {item.meaning}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </Card>
            ) : null}

            {/* Comprehension Questions */}
            {activePassage.questions.length > 0 ? (
              <View style={styles.questionsSection}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Comprehension Check
                </Text>
                {activePassage.questions.map((question, qIdx) => {
                  const answerKey = `${activePassage.id}-${qIdx}`;
                  const pickedIndex = answers[answerKey];
                  const answered = pickedIndex !== undefined;
                  const isRight = pickedIndex === question.correctIndex;

                  return (
                    <Card key={answerKey} padding={Spacing.md} style={styles.questionCard}>
                      <Text style={[styles.questionPrompt, { color: colors.text }]}>
                        {qIdx + 1}. {question.prompt}
                      </Text>
                      <View style={styles.optionsCol}>
                        {question.options.map((opt, oIdx) => {
                          const selected = pickedIndex === oIdx;
                          const isCorrectOption = oIdx === question.correctIndex;

                          let bg: string = colors.surfaceWarm;
                          let border: string = colors.border;
                          let textColor: string = colors.text;

                          if (answered && isCorrectOption) {
                            bg = Palette.greenLight;
                            border = Palette.green;
                            textColor = Palette.forest;
                          } else if (answered && selected && !isCorrectOption) {
                            bg = Palette.redSoft;
                            border = Palette.red;
                            textColor = Palette.redDeep;
                          }

                          return (
                            <Pressable
                              key={`${answerKey}-o-${oIdx}`}
                              disabled={answered}
                              onPress={() => {
                                triggerLightImpact();
                                setAnswers((prev) => ({ ...prev, [answerKey]: oIdx }));
                              }}
                              style={[
                                styles.optionBtn,
                                { backgroundColor: bg, borderColor: border },
                              ]}>
                              <Text style={[styles.optionText, { color: textColor }]}>{opt}</Text>
                              {answered && isCorrectOption ? (
                                <Ionicons name="checkmark-circle" size={18} color={Palette.forest} />
                              ) : answered && selected ? (
                                <Ionicons name="close-circle" size={18} color={Palette.redDeep} />
                              ) : null}
                            </Pressable>
                          );
                        })}
                      </View>
                      {answered ? (
                        <View
                          style={[
                            styles.explainBox,
                            { backgroundColor: isRight ? Palette.greenLight : Palette.redSoft },
                          ]}>
                          <Text
                            style={[
                              styles.explainText,
                              { color: isRight ? Palette.forest : Palette.redDeep },
                            ]}>
                            {isRight ? 'Correct! ' : 'Not quite. '}
                            {question.explanation}
                          </Text>
                        </View>
                      ) : null}
                    </Card>
                  );
                })}
              </View>
            ) : null}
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
  selectorRow: {
    gap: Spacing.sm,
  },
  passageTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    maxWidth: 230,
  },
  passageTabTitle: {
    ...Typography.caption,
    flexShrink: 1,
  },
  readingCard: {
    gap: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.xl,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaText: {
    ...Typography.caption,
  },
  titleBlock: {
    gap: 2,
  },
  jpTitle: {
    ...Typography.caption,
  },
  enTitle: {
    ...Typography.h2,
  },
  passageBody: {
    ...Typography.body,
    fontSize: 18,
    lineHeight: 32,
  },
  translationBox: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: 4,
  },
  translationLabel: {
    ...Typography.caption,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  translationText: {
    ...Typography.label,
    lineHeight: 22,
    fontWeight: '400',
  },
  controlRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  vocabCard: {
    gap: Spacing.sm + 2,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  vocabList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  vocabChip: {
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.sm,
    gap: 1,
  },
  vocabWord: {
    ...Typography.bodyBold,
    fontSize: 15,
  },
  vocabReading: {
    ...Typography.caption,
    fontSize: 11,
  },
  vocabMeaning: {
    ...Typography.caption,
    fontWeight: '400',
  },
  questionsSection: {
    gap: Spacing.md,
  },
  questionCard: {
    gap: Spacing.sm + 2,
  },
  questionPrompt: {
    ...Typography.bodyBold,
  },
  optionsCol: {
    gap: Spacing.sm,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 4,
  },
  optionText: {
    ...Typography.label,
    flex: 1,
  },
  explainBox: {
    borderRadius: Radius.md,
    padding: Spacing.sm + 2,
  },
  explainText: {
    ...Typography.caption,
    lineHeight: 19,
  },
});
