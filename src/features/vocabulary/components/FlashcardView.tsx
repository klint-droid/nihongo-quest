import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { JapanesePhrase } from '@/types/learning';

export interface FlashcardViewProps {
  phrase: JapanesePhrase;
  revealed: boolean;
  onFlip: () => void;
  onPlayAudio: () => void;
  isPlayingAudio: boolean;
}

export function FlashcardView({
  phrase,
  revealed,
  onFlip,
  onPlayAudio,
  isPlayingAudio,
}: FlashcardViewProps) {
  const { colors } = useColorTheme();
  const showRomaji = useSettingsStore((state) => state.showRomaji);

  return (
    <Pressable
      onPress={onFlip}
      accessibilityRole="button"
      accessibilityLabel={revealed ? `${phrase.english}, tap to show Japanese` : `${phrase.japanese}, tap to reveal meaning`}
      style={[
        styles.card,
        Shadows.card,
        {
          backgroundColor: revealed ? colors.primarySoft : colors.surface,
          borderColor: revealed ? colors.primary : colors.borderStrong,
        },
      ]}>
      <View style={styles.topRow}>
        <Badge label={phrase.category} tone={revealed ? 'primary' : 'info'} />
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onPlayAudio();
          }}
          accessibilityRole="button"
          accessibilityLabel={`Play audio for ${phrase.romaji}`}
          hitSlop={8}
          style={[
            styles.audioBtn,
            {
              backgroundColor: isPlayingAudio ? colors.primary : colors.infoSoft,
            },
          ]}>
          <Ionicons
            name={isPlayingAudio ? 'volume-high' : 'volume-medium'}
            size={22}
            color={isPlayingAudio ? colors.textOnPrimary : colors.info}
          />
        </Pressable>
      </View>

      <View style={styles.centerContent}>
        {phrase.furigana ? (
          <Text style={[styles.furigana, { color: colors.textSecondary }]}>{phrase.furigana}</Text>
        ) : null}
        <Text style={[styles.japanese, { color: colors.text }]}>{phrase.japanese}</Text>
        {showRomaji || revealed ? (
          <Text style={[styles.romaji, { color: colors.primary }]}>{phrase.romaji}</Text>
        ) : null}

        {revealed ? (
          <View style={[styles.meaningBlock, { borderTopColor: colors.border }]}>
            <Text style={[styles.english, { color: colors.text }]}>{phrase.english}</Text>
            {phrase.exampleSentence ? (
              <View style={styles.exampleBox}>
                <Text style={[styles.exampleJp, { color: colors.text }]}>
                  {phrase.exampleSentence}
                </Text>
                {phrase.exampleTranslation ? (
                  <Text style={[styles.exampleEn, { color: colors.textSecondary }]}>
                    {phrase.exampleTranslation}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : (
          <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
            Tap card to reveal English meaning
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xxl,
    borderWidth: 1,
    padding: Spacing.xl,
    minHeight: 320,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  audioBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  furigana: {
    ...Typography.label,
  },
  japanese: {
    ...Typography.kanaLarge,
    textAlign: 'center',
  },
  romaji: {
    ...Typography.h3,
  },
  meaningBlock: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    width: '100%',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  english: {
    ...Typography.h2,
    textAlign: 'center',
  },
  exampleBox: {
    alignItems: 'center',
    gap: 2,
  },
  exampleJp: {
    ...Typography.body,
    textAlign: 'center',
  },
  exampleEn: {
    ...Typography.label,
    fontWeight: '400',
    textAlign: 'center',
  },
  tapHint: {
    ...Typography.label,
    marginTop: Spacing.lg,
  },
});
