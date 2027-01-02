import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Radius } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface StreakFlameProps {
  /** Lit when the user has earned XP today (`todayXp > 0`). */
  lit: boolean;
  /** Icon size in dp. Container scales proportionally. */
  size?: number;
  /** Incrementing this triggers a fresh ignite pop (e.g. on Home focus). */
  replayKey?: number;
}

const FLAME_ORANGE = '#FF6B2C';
const FLAME_HALO_LIGHT = '#FFEADF';
const FLAME_HALO_DARK = '#3B2117';
const FLAME_RING = 'rgba(255, 107, 44, 0.34)';

/**
 * Two-state animated streak flame:
 * - Lit (`todayXp > 0`): vibrant orange-red flame with ignite pop, gentle flicker, and pulsing halo.
 * - Unlit (`todayXp === 0`): calm muted gray flame matching inactive UI.
 */
export function StreakFlame({ lit, size = 24, replayKey = 0 }: StreakFlameProps) {
  const { colors, isDark } = useColorTheme();
  const popScale = useSharedValue(1);
  const flickerScale = useSharedValue(1);
  const flickerTilt = useSharedValue(0);
  const haloScale = useSharedValue(1);
  const haloOpacity = useSharedValue(0);

  useEffect(() => {
    if (!lit) {
      popScale.value = withTiming(1, { duration: 180 });
      flickerScale.value = 1;
      flickerTilt.value = 0;
      haloScale.value = 1;
      haloOpacity.value = withTiming(0, { duration: 180 });
      return;
    }

    // Crisp ignite pop when Home opens / flame lights up
    popScale.value = 0.72;
    popScale.value = withSequence(
      withSpring(1.18, { damping: 9, stiffness: 260 }),
      withSpring(1, { damping: 12, stiffness: 200 }),
    );

    // Subtle organic flame flicker loop
    flickerScale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 520, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.96, { duration: 480, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.05, { duration: 440, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 500, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );

    flickerTilt.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 640, easing: Easing.inOut(Easing.ease) }),
        withTiming(5, { duration: 640, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );

    // Soft glowing outer ring pulse
    haloScale.value = withRepeat(
      withSequence(
        withTiming(1.16, { duration: 950, easing: Easing.out(Easing.ease) }),
        withTiming(1.0, { duration: 950, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
    haloOpacity.value = withRepeat(
      withSequence(
        withTiming(0.65, { duration: 950, easing: Easing.out(Easing.ease) }),
        withTiming(0.18, { duration: 950, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [flickerScale, flickerTilt, haloOpacity, haloScale, lit, popScale, replayKey]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: popScale.value * flickerScale.value },
      { rotate: `${flickerTilt.value}deg` },
    ],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: haloOpacity.value,
    transform: [{ scale: haloScale.value }],
  }));

  const boxSize = Math.round(size * 1.92);

  return (
    <View
      style={[
        styles.container,
        {
          width: boxSize,
          height: boxSize,
          backgroundColor: lit
            ? isDark
              ? FLAME_HALO_DARK
              : FLAME_HALO_LIGHT
            : colors.surfaceMuted,
        },
      ]}>
      {lit ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.haloRing,
            { borderColor: FLAME_RING },
            haloStyle,
          ]}
        />
      ) : null}

      <Animated.View style={flameStyle}>
        <Ionicons
          name="flame"
          size={size}
          color={lit ? FLAME_ORANGE : colors.textMuted}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  haloRing: {
    borderRadius: Radius.pill,
    borderWidth: 2,
  },
});
