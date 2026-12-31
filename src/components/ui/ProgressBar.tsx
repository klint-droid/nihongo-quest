import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Radius } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface ProgressBarProps {
  /** Normalized progress between 0 and 1 */
  progress: number;
  height?: number;
  color?: string;
  trackColor?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function ProgressBar({
  progress,
  height = 12,
  color,
  trackColor,
  style,
  accessibilityLabel = 'Learning progress',
}: ProgressBarProps) {
  const { colors } = useColorTheme();
  const clamped = Math.max(0, Math.min(1, progress));
  const animated = useSharedValue(clamped);

  useEffect(() => {
    animated.value = withTiming(clamped, { duration: 420 });
  }, [animated, clamped]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${animated.value * 100}%`,
  }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[
        styles.track,
        {
          height,
          backgroundColor: trackColor ?? colors.surfaceMuted,
        },
        style,
      ]}>
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: color ?? colors.primaryBright,
          },
          fillStyle,
        ]}>
        <View style={styles.shine} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  shine: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    height: 3,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
});
