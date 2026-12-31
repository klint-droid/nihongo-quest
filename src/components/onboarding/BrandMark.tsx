import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FontFamily, Palette, Radius, Shadows, Spacing } from '@/constants/designSystem';

export interface BrandMarkProps {
  showWordmark?: boolean;
  size?: number;
}

/**
 * Original Nihongo Quest emblem: forest green tile with soft torii-red rising dot
 * and crisp kanji "日" (Japan / Sun / Day).
 */
export function BrandMark({ showWordmark = true, size = 40 }: BrandMarkProps) {
  return (
    <View style={styles.row} accessibilityLabel="Nihongo Quest">
      <View
        style={[
          styles.tile,
          Shadows.soft,
          {
            width: size,
            height: size,
            borderRadius: Math.round(size * 0.3),
          },
        ]}>
        <View style={styles.sunDot} />
        <Text style={[styles.kanji, { fontSize: Math.round(size * 0.5) }]}>日</Text>
      </View>
      {showWordmark ? (
        <View>
          <Text style={styles.wordmark}>Nihongo Quest</Text>
          <Text style={styles.jpWordmark}>にほんごクエスト</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  tile: {
    backgroundColor: Palette.forest,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  sunDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Palette.red,
  },
  kanji: {
    fontFamily: FontFamily.extraBold,
    color: '#FFFFFF',
  },
  wordmark: {
    fontFamily: FontFamily.extraBold,
    fontSize: 17,
    color: Palette.ink,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  jpWordmark: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    color: Palette.redDeep,
    letterSpacing: 0.4,
  },
});
