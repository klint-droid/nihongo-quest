import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface AppLaunchSplashProps {
  ready: boolean;
}

const MIN_VISIBLE_MS = 1200;

/**
 * Branded launch loading screen displaying the Nihongo Quest Shiba icon,
 * subtle loading state, and "Powered by Affinitec" footer attribution.
 * Smoothly fades out once app hydration completes.
 */
export function AppLaunchSplash({ ready }: AppLaunchSplashProps) {
  const { colors } = useColorTheme();
  const insets = useSafeAreaInsets();
  const [minElapsed, setMinElapsed] = useState(false);
  const [visible, setVisible] = useState(true);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinElapsed(true);
    }, MIN_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || !minElapsed) {
      return;
    }
    opacity.value = withTiming(0, { duration: 320 }, (finished) => {
      if (finished) {
        runOnJS(setVisible)(false);
      }
    });
  }, [minElapsed, opacity, ready]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents={ready && minElapsed ? 'none' : 'auto'}
      accessibilityLabel="Loading Nihongo Quest"
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        { backgroundColor: colors.background },
        animatedStyle,
      ]}>
      <View style={styles.centerBlock}>
        <Image
          source={require('../../../assets/images/splash-icon.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
        <Text style={[styles.title, { color: colors.primary }]}>Nihongo Quest</Text>
        <Text style={[styles.tagline, { color: colors.textMuted }]}>
          Your Japanese journey starts here
        </Text>
        <ActivityIndicator
          size="small"
          color={Palette.green}
          style={styles.spinner}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.sm }]}>
        <Text style={[styles.poweredBy, { color: colors.textMuted }]}>Powered by</Text>
        <Text style={[styles.publisher, { color: colors.text }]}>Affinitec</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 999,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  centerBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
  },
  logo: {
    width: 156,
    height: 156,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h1,
    letterSpacing: -0.4,
  },
  tagline: {
    ...Typography.caption,
    fontWeight: '500',
  },
  spinner: {
    marginTop: Spacing.lg,
  },
  footer: {
    alignItems: 'center',
    gap: 2,
  },
  poweredBy: {
    ...Typography.caption,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  publisher: {
    ...Typography.bodyBold,
    fontSize: 15,
    letterSpacing: 0.4,
  },
});
