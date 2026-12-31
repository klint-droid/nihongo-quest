import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { SpeakingPrompt } from '@/types/learning';

export interface SpeakingPromptCardProps {
  prompt: SpeakingPrompt;
  isPlaying: boolean;
  isRecordingThis: boolean;
  onListen: () => void;
  onListenSlow: () => void;
  onPracticeMic: () => void;
}

export function SpeakingPromptCard({
  prompt,
  isPlaying,
  isRecordingThis,
  onListen,
  onListenSlow,
  onPracticeMic,
}: SpeakingPromptCardProps) {
  const { colors } = useColorTheme();

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <Badge
          label={prompt.category === 'listening' ? 'Listening' : 'Pronunciation'}
          tone={prompt.category === 'listening' ? 'info' : 'accent'}
          icon={prompt.category === 'listening' ? 'headset' : 'mic'}
        />
        <Badge label={prompt.difficulty} tone="neutral" />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{prompt.title}</Text>
      <Text style={[styles.japanese, { color: colors.text }]}>{prompt.japanese}</Text>
      <Text style={[styles.romaji, { color: colors.primary }]}>{prompt.romaji}</Text>
      <Text style={[styles.english, { color: colors.textSecondary }]}>{prompt.english}</Text>

      <View style={[styles.tipRow, { backgroundColor: colors.highlightSoft }]}>
        <Ionicons name="bulb-outline" size={18} color={colors.highlightText} />
        <Text style={[styles.tipText, { color: colors.highlightText }]}>{prompt.tip}</Text>
      </View>

      <View style={styles.actions}>
        <Button
          title={isPlaying ? 'Playing...' : 'Listen'}
          onPress={onListen}
          variant="info"
          size="md"
          pill
          leftIcon={isPlaying ? 'volume-high' : 'volume-medium'}
          style={styles.actionBtn}
        />
        <Button
          title="Slow"
          onPress={onListenSlow}
          variant="outline"
          size="md"
          pill
          leftIcon="speedometer-outline"
        />
        <Button
          title={isRecordingThis ? 'Stop' : 'Speak'}
          onPress={onPracticeMic}
          variant={isRecordingThis ? 'accent' : 'primary'}
          size="md"
          pill
          leftIcon={isRecordingThis ? 'stop' : 'mic'}
          style={styles.actionBtn}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    ...Typography.label,
  },
  japanese: {
    ...Typography.h2,
  },
  romaji: {
    ...Typography.bodyBold,
  },
  english: {
    ...Typography.body,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm + 2,
    borderRadius: 12,
    marginTop: Spacing.xs,
  },
  tipText: {
    ...Typography.caption,
    flex: 1,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
});
