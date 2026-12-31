import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { MochiMascot } from '@/components/ui/MochiMascot';
import { FontFamily, Palette, Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';

export function WelcomeHeroArt() {
  return (
    <View style={styles.stage} accessibilityLabel="Nihongo Quest mascot illustration">
      <View style={[styles.haloLarge, { backgroundColor: Palette.greenLight }]} />
      <View style={[styles.haloInner, { backgroundColor: '#FFFFFF' }, Shadows.floating]}>
        <MochiMascot size={112} mood="cheering" />
      </View>

      <View style={[styles.floatChip, styles.chipTopLeft, Shadows.card]}>
        <Text style={[styles.floatKana, { color: Palette.forest }]}>あ</Text>
      </View>
      <View style={[styles.floatChip, styles.chipTopRight, Shadows.card, { backgroundColor: Palette.redSoft }]}>
        <Text style={[styles.floatKana, { color: Palette.redDeep }]}>語</Text>
      </View>
      <View style={[styles.floatChipWide, styles.chipBottom, Shadows.card, { backgroundColor: Palette.yellowSoft }]}>
        <Ionicons name="sparkles" size={14} color={Palette.yellowDeep} />
        <Text style={[styles.floatLabel, { color: Palette.yellowDeep }]}>はじめまして！</Text>
      </View>
    </View>
  );
}

export function DiscoverIllustration() {
  return (
    <View style={styles.stage}>
      <View style={[styles.haloLarge, { backgroundColor: Palette.skySoft }]} />

      <View style={styles.cardFan}>
        <View style={[styles.scriptCard, styles.fanLeft, Shadows.card, { backgroundColor: Palette.redSoft }]}>
          <Text style={[styles.scriptGlyph, { color: Palette.redDeep }]}>ア</Text>
          <Text style={[styles.scriptSub, { color: Palette.redDeep }]}>Katakana</Text>
        </View>

        <View style={[styles.scriptCard, styles.fanCenter, Shadows.floating, { backgroundColor: '#FFFFFF' }]}>
          <Text style={[styles.scriptGlyphLg, { color: Palette.forest }]}>あ</Text>
          <Text style={[styles.scriptSub, { color: Palette.forest }]}>Hiragana</Text>
        </View>

        <View style={[styles.scriptCard, styles.fanRight, Shadows.card, { backgroundColor: Palette.lavenderSoft }]}>
          <Text style={[styles.scriptGlyph, { color: Palette.lavenderInk }]}>山</Text>
          <Text style={[styles.scriptSub, { color: Palette.lavenderInk }]}>Kanji</Text>
        </View>
      </View>

      <View style={[styles.floatChipWide, styles.chipBottom, Shadows.card, { backgroundColor: Palette.greenLight }]}>
        <Ionicons name="book" size={14} color={Palette.forest} />
        <Text style={[styles.floatLabel, { color: Palette.forest }]}>Vocab &amp; N5 Grammar</Text>
      </View>
    </View>
  );
}

export function PaceIllustration() {
  return (
    <View style={styles.stage}>
      <View style={[styles.haloLarge, { backgroundColor: Palette.yellowSoft }]} />

      <View style={[styles.paceCard, Shadows.floating]}>
        <View style={styles.paceHeader}>
          <View style={[styles.paceBadge, { backgroundColor: Palette.greenLight }]}>
            <Ionicons name="time" size={14} color={Palette.forest} />
            <Text style={[styles.paceBadgeText, { color: Palette.forest }]}>5 min lesson</Text>
          </View>
          <View style={[styles.paceBadge, { backgroundColor: Palette.redSoft }]}>
            <Ionicons name="flame" size={14} color={Palette.redDeep} />
            <Text style={[styles.paceBadgeText, { color: Palette.redDeep }]}>7-day streak</Text>
          </View>
        </View>

        <View style={styles.paceProgressTrack}>
          <View style={styles.paceProgressFill} />
        </View>

        <View style={styles.paceRewardsRow}>
          <View style={[styles.rewardPill, { backgroundColor: Palette.yellowSoft }]}>
            <Ionicons name="star" size={18} color={Palette.yellowDeep} />
            <Text style={[styles.rewardText, { color: Palette.yellowDeep }]}>+25 XP</Text>
          </View>
          <View style={[styles.rewardPill, { backgroundColor: Palette.skySoft }]}>
            <Ionicons name="trophy" size={18} color={Palette.skyInk} />
            <Text style={[styles.rewardText, { color: Palette.skyInk }]}>First Steps</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export function PracticeIllustration() {
  const tiles: Array<{
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    bg: string;
    fg: string;
  }> = [
    { icon: 'brush', label: 'Write Kana', bg: Palette.lavenderSoft, fg: Palette.lavenderInk },
    { icon: 'layers', label: 'Flashcards', bg: Palette.greenLight, fg: Palette.forest },
    { icon: 'headset', label: 'Listen', bg: Palette.skySoft, fg: Palette.skyInk },
    { icon: 'mic', label: 'Speak', bg: Palette.redSoft, fg: Palette.redDeep },
  ];

  return (
    <View style={styles.stage}>
      <View style={[styles.haloLarge, { backgroundColor: Palette.greenLight }]} />
      <View style={styles.mosaicGrid}>
        {tiles.map((tile) => (
          <View key={tile.label} style={[styles.mosaicTile, Shadows.card, { backgroundColor: '#FFFFFF' }]}>
            <View style={[styles.mosaicIcon, { backgroundColor: tile.bg }]}>
              <Ionicons name={tile.icon} size={24} color={tile.fg} />
            </View>
            <Text style={styles.mosaicLabel}>{tile.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    height: 256,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  haloLarge: {
    position: 'absolute',
    width: 226,
    height: 226,
    borderRadius: 113,
    opacity: 0.78,
  },
  haloInner: {
    width: 168,
    height: 168,
    borderRadius: 84,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatChip: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: Radius.lg,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipTopLeft: {
    top: 24,
    left: 26,
    transform: [{ rotate: '-10deg' }],
  },
  chipTopRight: {
    top: 32,
    right: 26,
    transform: [{ rotate: '9deg' }],
  },
  floatKana: {
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
  },
  floatChipWide: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  chipBottom: {
    bottom: 14,
  },
  floatLabel: {
    ...Typography.caption,
  },
  cardFan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scriptCard: {
    width: 92,
    height: 118,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  fanLeft: {
    transform: [{ rotate: '-12deg' }, { translateX: 16 }, { translateY: 12 }],
  },
  fanCenter: {
    width: 108,
    height: 136,
    zIndex: 2,
  },
  fanRight: {
    transform: [{ rotate: '12deg' }, { translateX: -16 }, { translateY: 12 }],
  },
  scriptGlyph: {
    fontFamily: FontFamily.extraBold,
    fontSize: 38,
  },
  scriptGlyphLg: {
    fontFamily: FontFamily.extraBold,
    fontSize: 52,
  },
  scriptSub: {
    ...Typography.caption,
    fontSize: 11,
  },
  paceCard: {
    width: '90%',
    maxWidth: 300,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  paceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  paceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  paceBadgeText: {
    ...Typography.caption,
    fontSize: 11,
  },
  paceProgressTrack: {
    height: 12,
    borderRadius: Radius.pill,
    backgroundColor: Palette.sageTrack,
    overflow: 'hidden',
  },
  paceProgressFill: {
    width: '72%',
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Palette.green,
  },
  paceRewardsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  rewardPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.lg,
  },
  rewardText: {
    ...Typography.caption,
  },
  mosaicGrid: {
    width: 244,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm + 2,
    justifyContent: 'center',
  },
  mosaicTile: {
    width: 114,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  mosaicIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mosaicLabel: {
    ...Typography.caption,
    color: Palette.ink,
  },
});
