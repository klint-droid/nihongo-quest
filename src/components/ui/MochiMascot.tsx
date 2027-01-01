import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export type MochiMood = 'happy' | 'cheering' | 'thinking' | 'sleeping';

export interface MochiMascotProps {
  size?: number;
  mood?: MochiMood;
  speechBubble?: string;
  animate?: boolean;
}

const MASCOT_SOURCE = require('../../../assets/images/mascot.png');

/**
 * Nekolumi mascot component displaying the 3D Shiba Inu reading companion.
 * Supports subtle mood-based idle animations and an optional speech bubble.
 */
export function MochiMascot({
  size = 76,
  mood = 'happy',
  speechBubble,
  animate = true,
}: MochiMascotProps) {
  const { colors } = useColorTheme();
  const bob = useSharedValue(0);
  const tilt = useSharedValue(0);

  useEffect(() => {
    if (!animate || mood === 'sleeping') {
      bob.value = 0;
      tilt.value = 0;
      return;
    }

    const distance = mood === 'cheering' ? -6 : -4;
    const duration = mood === 'cheering' ? 950 : 1450;

    bob.value = withRepeat(
      withSequence(
        withTiming(distance, { duration, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );

    if (mood === 'thinking') {
      tilt.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(4, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    } else if (mood === 'cheering') {
      tilt.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 750, easing: Easing.inOut(Easing.ease) }),
          withTiming(3, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    } else {
      tilt.value = 0;
    }
  }, [animate, bob, mood, tilt]);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }, { rotate: `${tilt.value}deg` }],
  }));

  return (
    <View style={styles.container} accessibilityLabel={`Nekolumi mascot feeling ${mood}`}>
      <Animated.View style={[mascotStyle, mood === 'sleeping' ? styles.sleeping : null]}>
        <Image
          source={MASCOT_SOURCE}
          style={{ width: size, height: size }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </Animated.View>

      {speechBubble ? (
        <View
          style={[
            styles.bubble,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Text style={[styles.bubbleText, { color: colors.text }]}>{speechBubble}</Text>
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
  sleeping: {
    opacity: 0.72,
  },
  bubble: {
    flexShrink: 1,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  bubbleText: {
    ...Typography.label,
  },
});
