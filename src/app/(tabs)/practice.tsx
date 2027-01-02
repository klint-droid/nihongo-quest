import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Card, MochiMascot, ScreenHeader } from '@/components/ui';
import { Layout, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

interface PracticeActivity {
  id: string;
  title: string;
  japanese: string;
  description: string;
  badge: string;
  icon: keyof typeof Ionicons.glyphMap;
  tintBg: string;
  tintInk: string;
  tone: 'primary' | 'writing' | 'info' | 'peach';
  route:
    | '/quiz'
    | '/vocabulary/flashcards'
    | '/writing'
    | '/kanji'
    | '/grammar'
    | '/reading'
    | '/listening';
}

const PRACTICE_ACTIVITIES: PracticeActivity[] = [
  {
    id: 'quiz',
    title: 'Visual Quiz',
    japanese: 'クイズ',
    description: 'Timed & untimed color and object quizzes with Japanese voiceover.',
    badge: 'Voiceover • 10s',
    icon: 'flash',
    tintBg: Palette.redSoft,
    tintInk: Palette.redDeep,
    tone: 'peach',
    route: '/quiz',
  },
  {
    id: 'vocab',
    title: 'Vocabulary Flashcards',
    japanese: 'たんご',
    description: 'Flip, listen, and lock in essential words across N5–N1.',
    badge: 'N5–N1 deck',
    icon: 'layers',
    tintBg: Palette.greenLight,
    tintInk: Palette.forest,
    tone: 'primary',
    route: '/vocabulary/flashcards',
  },
  {
    id: 'kanji',
    title: 'Kanji Trainer',
    japanese: 'かんじ',
    description: 'Master readings, meanings, stroke counts, and real compounds.',
    badge: 'N5–N1 kanji',
    icon: 'grid',
    tintBg: Palette.yellowSoft,
    tintInk: Palette.yellowDeep,
    tone: 'primary',
    route: '/kanji',
  },
  {
    id: 'reading',
    title: 'Reading Practice',
    japanese: 'どっかい',
    description: 'Read natural N5–N1 passages with kana aid and quizzes.',
    badge: 'N3–N1 focus',
    icon: 'reader',
    tintBg: Palette.greenLight,
    tintInk: Palette.forest,
    tone: 'primary',
    route: '/reading',
  },
  {
    id: 'writing',
    title: 'Kana Writing Canvas',
    japanese: 'かく',
    description: 'Trace Hiragana, Katakana, and Kanji with smooth strokes.',
    badge: 'Drawing canvas',
    icon: 'brush',
    tintBg: Palette.lavenderSoft,
    tintInk: Palette.lavenderInk,
    tone: 'writing',
    route: '/writing',
  },
  {
    id: 'grammar',
    title: 'Grammar Builder',
    japanese: 'ぶんぽう',
    description: 'Structured sentence patterns from N5 foundations to N1.',
    badge: 'N5–N1 patterns',
    icon: 'construct',
    tintBg: Palette.skySoft,
    tintInk: Palette.skyInk,
    tone: 'info',
    route: '/grammar',
  },
  {
    id: 'review',
    title: 'Listening Review',
    japanese: 'きく',
    description: 'Sharpen your ear with everyday polite phrases.',
    badge: 'Audio drills',
    icon: 'headset',
    tintBg: Palette.peachSoft,
    tintInk: Palette.peachInk,
    tone: 'peach',
    route: '/listening',
  },
];

export default function PracticeScreen() {
  const { colors } = useColorTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Practice Hub" subtitle="Strengthen every Japanese skill" />

        <Card variant="warm" elevated={false} padding={Spacing.md} style={styles.mascotBanner}>
          <MochiMascot
            size={56}
            mood="happy"
            speechBubble="5 minutes of review beats an hour of cramming."
          />
        </Card>

        {/* 2-Column Featured Practice Grid */}
        <View style={styles.grid}>
          {PRACTICE_ACTIVITIES.map((activity) => (
            <Card
              key={activity.id}
              onPress={() => router.push(activity.route)}
              accessibilityLabel={activity.title}
              accessibilityHint={activity.description}
              padding={Spacing.md}
              style={styles.gridCard}>
              <View style={styles.cardTop}>
                <View style={[styles.iconBox, { backgroundColor: activity.tintBg }]}>
                  <Ionicons name={activity.icon} size={24} color={activity.tintInk} />
                </View>
                <Text style={[styles.jpTag, { color: activity.tintInk }]}>{activity.japanese}</Text>
              </View>

              <View style={styles.textBlock}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{activity.title}</Text>
                <Text style={[styles.cardDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                  {activity.description}
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <Badge label={activity.badge} tone={activity.tone} />
                <Ionicons name="arrow-forward" size={16} color={colors.textMuted} />
              </View>
            </Card>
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
  mascotBanner: {
    borderRadius: Radius.xl,
  },
  grid: {
    gap: Spacing.md,
  },
  gridCard: {
    gap: Spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jpTag: {
    ...Typography.label,
    fontFamily: Typography.bodyBold.fontFamily,
  },
  textBlock: {
    gap: 2,
  },
  cardTitle: {
    ...Typography.h3,
  },
  cardDesc: {
    ...Typography.label,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
