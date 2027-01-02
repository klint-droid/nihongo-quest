import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Button, Card, LoadingState, ScreenHeader } from '@/components/ui';
import { Layout, Radius, Spacing, TouchTarget, Typography } from '@/constants/designSystem';
import { KanaDrawingCanvas, useKanaCharacters } from '@/features/writing';
import { useColorTheme } from '@/hooks/useColorTheme';
import { progressApi } from '@/services/api/progressApi';
import { useAuthStore, useGamificationStore, useWritingStore } from '@/stores';

export default function WritingPracticeScreen() {
  const { colors } = useColorTheme();
  const queryClient = useQueryClient();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const awardXp = useGamificationStore((state) => state.awardXp);
  const applyServerStats = useGamificationStore((state) => state.applyServerStats);
  const { data: characters, isLoading } = useKanaCharacters();
  const selectedKanaId = useWritingStore((state) => state.selectedKanaId);
  const showGuide = useWritingStore((state) => state.showGuide);
  const completedKanaIds = useWritingStore((state) => state.completedKanaIds);
  const hydrateWriting = useWritingStore((state) => state.hydrate);
  const setSelectedKanaId = useWritingStore((state) => state.setSelectedKanaId);
  const setShowGuide = useWritingStore((state) => state.setShowGuide);
  const markCompleted = useWritingStore((state) => state.markCompleted);

  const [strokeCount, setStrokeCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    void hydrateWriting();
  }, [hydrateWriting]);

  if (isLoading || !characters) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingState message="Preparing writing canvas..." />
      </SafeAreaView>
    );
  }

  const foundIndex = selectedKanaId
    ? characters.findIndex((item) => item.id === selectedKanaId)
    : -1;
  const selectedIndex = foundIndex >= 0 ? foundIndex : 0;
  const current = characters[selectedIndex] ?? characters[0];
  const practicedCount = characters.filter((item) => completedKanaIds.includes(item.id)).length;

  const handleSelectIndex = (nextIdx: number) => {
    const nextChar = characters[nextIdx];
    if (nextChar) {
      setSelectedKanaId(nextChar.id);
    }
    setStrokeCount(0);
    setSavedNotice(null);
    setIsDrawing(false);
  };

  const handleSavePractice = async () => {
    setIsSaving(true);
    setSavedNotice(null);
    try {
      if (isSignedIn) {
        const stats = await progressApi.completeWriting(current.id, Math.max(1, strokeCount));
        applyServerStats(stats);
        void queryClient.invalidateQueries({ queryKey: ['gamification'] });
        void queryClient.invalidateQueries({ queryKey: ['progress', 'weekly'] });
      } else {
        awardXp(5);
      }
      markCompleted(current.id);
      setSavedNotice('Practice saved! +5 XP');
    } catch {
      awardXp(5);
      markCompleted(current.id);
      setSavedNotice('Saved locally (+5 XP)');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        scrollEnabled={!isDrawing}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Writing Practice"
          subtitle={`${practicedCount} of ${characters.length} characters practiced`}
          showBack
          rightSlot={<Badge label={`${current.strokeCount} strokes`} tone="writing" />}
        />

        {/* Character selector strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pickerRow}>
          {characters.map((item, idx) => {
            const active = idx === selectedIndex;
            const done = completedKanaIds.includes(item.id);
            return (
              <Pressable
                key={item.id}
                onPress={() => handleSelectIndex(idx)}
                accessibilityRole="button"
                accessibilityLabel={`Practice ${item.character}, ${item.romaji}${done ? ', practiced' : ''}`}
                style={[
                  styles.charChip,
                  {
                    backgroundColor: active ? colors.writing : colors.surface,
                    borderColor: active
                      ? colors.writingBorder
                      : done
                        ? colors.successBright
                        : colors.borderStrong,
                  },
                ]}>
                {done ? (
                  <View
                    style={[
                      styles.doneBadge,
                      { backgroundColor: active ? colors.surface : colors.successBright },
                    ]}>
                    <Ionicons
                      name="checkmark"
                      size={10}
                      color={active ? colors.writing : colors.surface}
                    />
                  </View>
                ) : null}
                <Text
                  style={[
                    styles.charChipText,
                    { color: active ? colors.textOnPrimary : colors.text },
                  ]}>
                  {item.character}
                </Text>
                <Text
                  style={[
                    styles.charChipSub,
                    { color: active ? colors.textOnPrimary : colors.textSecondary },
                  ]}>
                  {item.romaji}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Card variant="writingSoft" style={styles.infoCard}>
          <View style={styles.infoTopRow}>
            <View style={styles.infoTextCol}>
              <Text style={[styles.charTitle, { color: colors.text }]}>
                {current.character} — &ldquo;{current.romaji}&rdquo;
              </Text>
              <Text style={[styles.mnemonic, { color: colors.textSecondary }]}>
                {current.mnemonic}
              </Text>
            </View>
            <Button
              title={showGuide ? 'Hide Guide' : 'Show Guide'}
              variant="outline"
              size="md"
              onPress={() => setShowGuide(!showGuide)}
            />
          </View>
          <Text style={[styles.exampleText, { color: colors.writing }]}>
            Example: {current.exampleWord} ({current.exampleReading}) — {current.exampleMeaning}
          </Text>
        </Card>

        <KanaDrawingCanvas
          key={current.id}
          guideCharacter={current.character}
          showGuide={showGuide}
          onStrokeComplete={(count) => setStrokeCount(count)}
          onDrawingStateChange={setIsDrawing}
        />

        <Button
          title={savedNotice ?? 'Save Practice (+5 XP)'}
          variant="primary"
          pill
          fullWidth
          loading={isSaving}
          disabled={Boolean(savedNotice)}
          leftIcon={savedNotice ? 'checkmark-circle' : 'star'}
          onPress={() => {
            void handleSavePractice();
          }}
        />

        <View style={styles.navRow}>
          <Button
            title="Previous"
            variant="outline"
            pill
            style={styles.navBtn}
            disabled={selectedIndex === 0}
            onPress={() => handleSelectIndex(Math.max(0, selectedIndex - 1))}
          />
          <Button
            title="Next Character"
            variant="writing"
            pill
            style={styles.navBtn}
            rightIcon="arrow-forward"
            onPress={() => handleSelectIndex((selectedIndex + 1) % characters.length)}
          />
        </View>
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
  pickerRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  charChip: {
    width: 60,
    minHeight: TouchTarget.buttonHeight,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    position: 'relative',
  },
  doneBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  charChipText: {
    ...Typography.h2,
  },
  charChipSub: {
    ...Typography.caption,
  },
  infoCard: {
    gap: Spacing.sm,
  },
  infoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  infoTextCol: {
    flex: 1,
    gap: 2,
  },
  charTitle: {
    ...Typography.h3,
  },
  mnemonic: {
    ...Typography.label,
    fontWeight: '400',
  },
  exampleText: {
    ...Typography.caption,
  },
  navRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  navBtn: {
    flex: 1,
  },
});
