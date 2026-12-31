import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Button, Card, LoadingState, ScreenHeader } from '@/components/ui';
import { Layout, Spacing, Typography } from '@/constants/designSystem';
import { useSpeakingPrompts } from '@/features/speaking';
import { useColorTheme, useLessonAudio } from '@/hooks';

export default function ListeningExercisesScreen() {
  const { colors } = useColorTheme();
  const { data: prompts, isLoading } = useSpeakingPrompts();
  const { isPlaying, lastPlayedLabel, playSample } = useLessonAudio();
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  if (isLoading || !prompts) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingState message="Loading listening exercises..." />
      </SafeAreaView>
    );
  }

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Listening Exercises"
          subtitle="Play first, then check the meaning"
          showBack
        />

        {prompts.map((item) => {
          const revealed = revealedIds.includes(item.id);
          const playingThis = isPlaying && lastPlayedLabel === item.japanese;

          return (
            <Card key={item.id} style={styles.card}>
              <View style={styles.topRow}>
                <Badge label={item.difficulty} tone="info" icon="headset" />
                <Text style={[styles.itemTitle, { color: colors.textSecondary }]}>{item.title}</Text>
              </View>

              <View style={styles.listenRow}>
                <Button
                  title={playingThis ? 'Playing...' : 'Play Audio'}
                  variant="info"
                  pill
                  leftIcon={playingThis ? 'volume-high' : 'play'}
                  onPress={() => playSample(item.japanese)}
                  style={styles.listenBtn}
                />
                <Button
                  title="Slow"
                  variant="outline"
                  pill
                  leftIcon="speedometer-outline"
                  onPress={() => playSample(item.japanese, { slow: true })}
                />
              </View>

              {revealed ? (
                <View style={[styles.transcript, { backgroundColor: colors.infoSoft }]}>
                  <Text style={[styles.jpText, { color: colors.text }]}>{item.japanese}</Text>
                  <Text style={[styles.romajiText, { color: colors.info }]}>{item.romaji}</Text>
                  <Text style={[styles.enText, { color: colors.textSecondary }]}>
                    {item.english}
                  </Text>
                </View>
              ) : (
                <View style={[styles.hiddenBox, { backgroundColor: colors.surfaceWarm }]}>
                  <Ionicons name="eye-off-outline" size={20} color={colors.textSecondary} />
                  <Text style={[styles.hiddenText, { color: colors.textSecondary }]}>
                    Transcript hidden to train your ear
                  </Text>
                </View>
              )}

              <Button
                title={revealed ? 'Hide Transcript' : 'Reveal Transcript'}
                variant="outline"
                size="md"
                onPress={() => toggleReveal(item.id)}
              />
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: Layout.screenPadding,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  card: {
    gap: Spacing.md,
  },
  listenRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  listenBtn: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  itemTitle: {
    ...Typography.label,
    flex: 1,
    textAlign: 'right',
  },
  transcript: {
    padding: Spacing.md,
    borderRadius: 14,
    gap: 2,
  },
  jpText: {
    ...Typography.h2,
  },
  romajiText: {
    ...Typography.bodyBold,
  },
  enText: {
    ...Typography.body,
  },
  hiddenBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 14,
  },
  hiddenText: {
    ...Typography.label,
    fontWeight: '400',
  },
});
