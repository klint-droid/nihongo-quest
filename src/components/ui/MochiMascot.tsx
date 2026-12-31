import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Palette, Radius, Spacing, Typography } from '@/constants/designSystem';

export type MochiMood = 'happy' | 'cheering' | 'thinking' | 'sleeping';

export interface MochiMascotProps {
  size?: number;
  mood?: MochiMood;
  speechBubble?: string;
  animate?: boolean;
}

/**
 * Mochi — Nihongo Quest's original cute matcha-sprout spirit mascot.
 * Drawn with pure React Native views so it renders crisply on Android, iOS, and web.
 */
export function MochiMascot({
  size = 76,
  mood = 'happy',
  speechBubble,
  animate = true,
}: MochiMascotProps) {
  const bob = useSharedValue(0);

  useEffect(() => {
    if (!animate) {
      bob.value = 0;
      return;
    }
    bob.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [animate, bob]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
  }));

  const bodyWidth = size;
  const bodyHeight = size * 0.86;
  const eyeSize = Math.max(5, Math.round(size * 0.095));
  const cheekSize = Math.max(7, Math.round(size * 0.14));

  return (
    <View style={styles.container} accessibilityLabel={`Mochi mascot feeling ${mood}`}>
      <Animated.View style={[styles.mascotWrap, bodyStyle]}>
        {/* Little matcha leaf sprout on top */}
        <View style={[styles.sproutContainer, { height: size * 0.22 }]}>
          <View
            style={[
              styles.leafLeft,
              {
                width: size * 0.18,
                height: size * 0.11,
                backgroundColor: Palette.green,
              },
            ]}
          />
          <View
            style={[
              styles.stem,
              {
                width: Math.max(2, size * 0.04),
                height: size * 0.14,
                backgroundColor: Palette.forest,
              },
            ]}
          />
          <View
            style={[
              styles.leafRight,
              {
                width: size * 0.16,
                height: size * 0.1,
                backgroundColor: '#7BE098',
              },
            ]}
          />
        </View>

        {/* Plump warm mochi body */}
        <View
          style={[
            styles.body,
            {
              width: bodyWidth,
              height: bodyHeight,
              borderRadius: bodyWidth * 0.44,
              borderColor: mood === 'cheering' ? Palette.yellow : Palette.borderStrong,
            },
          ]}>
          {/* Tiny red torii ribbon accent */}
          <View
            style={[
              styles.ribbon,
              {
                width: bodyWidth * 0.22,
                height: Math.max(5, size * 0.08),
                backgroundColor: Palette.red,
                bottom: bodyHeight * 0.1,
              },
            ]}
          />

          {/* Face row */}
          <View style={[styles.face, { marginTop: bodyHeight * 0.12 }]}>
            <View style={styles.eyesRow}>
              <View
                style={[
                  styles.eye,
                  {
                    width: eyeSize,
                    height: mood === 'sleeping' ? 2.5 : eyeSize,
                    borderRadius: eyeSize,
                  },
                ]}
              />
              <View
                style={[
                  styles.eye,
                  {
                    width: eyeSize,
                    height: mood === 'sleeping' ? 2.5 : eyeSize,
                    borderRadius: eyeSize,
                    marginLeft: size * 0.26,
                  },
                ]}
              />
            </View>

            {/* Rosy blush cheeks + smile */}
            <View style={[styles.mouthRow, { marginTop: size * 0.04 }]}>
              <View
                style={[
                  styles.cheek,
                  {
                    width: cheekSize,
                    height: cheekSize * 0.65,
                    borderRadius: cheekSize,
                  },
                ]}
              />
              <View
                style={[
                  mood === 'thinking' ? styles.mouthFlat : styles.mouthSmile,
                  {
                    width: size * 0.14,
                    height: mood === 'cheering' ? size * 0.1 : size * 0.07,
                    marginHorizontal: size * 0.06,
                  },
                ]}
              />
              <View
                style={[
                  styles.cheek,
                  {
                    width: cheekSize,
                    height: cheekSize * 0.65,
                    borderRadius: cheekSize,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </Animated.View>

      {speechBubble ? (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{speechBubble}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  mascotWrap: {
    alignItems: 'center',
  },
  sproutContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: -3,
    zIndex: 2,
  },
  stem: {
    borderRadius: 2,
  },
  leafLeft: {
    borderTopLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 4,
    transform: [{ rotate: '-28deg' }, { translateX: 2 }, { translateY: -3 }],
  },
  leafRight: {
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    borderTopLeftRadius: 4,
    borderBottomRightRadius: 4,
    transform: [{ rotate: '28deg' }, { translateX: -2 }, { translateY: -2 }],
  },
  body: {
    backgroundColor: '#FFF9EC',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  face: {
    alignItems: 'center',
  },
  eyesRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eye: {
    backgroundColor: Palette.ink,
  },
  mouthRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cheek: {
    backgroundColor: '#F7A89E',
    opacity: 0.78,
  },
  mouthSmile: {
    borderBottomWidth: 2.5,
    borderBottomColor: Palette.ink,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  mouthFlat: {
    borderBottomWidth: 2.5,
    borderBottomColor: Palette.ink,
    borderRadius: 4,
  },
  ribbon: {
    position: 'absolute',
    borderRadius: Radius.pill,
    opacity: 0.85,
  },
  bubble: {
    flexShrink: 1,
    backgroundColor: Palette.white,
    borderColor: Palette.hairline,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  bubbleText: {
    ...Typography.label,
    color: Palette.ink,
  },
});
