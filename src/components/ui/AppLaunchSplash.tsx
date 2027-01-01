import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily, Palette, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface AppLaunchSplashProps {
  ready: boolean;
  fontsReady?: boolean;
}

const MIN_VISIBLE_MS = 3000;

/**
 * Branded launch loading screen displaying the Nekolumi icon,
 * subtle loading state, and "Powered by Affinitec" footer attribution.
 * Smoothly fades out once app hydration completes.
 */
export function AppLaunchSplash({ ready, fontsReady = true }: AppLaunchSplashProps) {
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
      accessibilityLabel="Loading Nekolumi"
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        { backgroundColor: colors.background },
        animatedStyle,
      ]}>
      <View key={fontsReady ? 'center-loaded' : 'center-loading'} style={styles.centerBlock}>
        <Image
          source={require('../../../assets/images/splash-icon.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
        <Text
          style={[
            styles.title,
            { color: colors.primary },
            fontsReady ? null : styles.systemFallbackBold,
          ]}>
          Nekolumi
        </Text>
        <Text
          style={[
            styles.tagline,
            { color: colors.textMuted },
            fontsReady ? null : styles.systemFallbackRegular,
          ]}>
          Learn Japanese with your little companion.
        </Text>
        <ActivityIndicator
          size="small"
          color={Palette.green}
          style={styles.spinner}
        />
      </View>

      <View
        key={fontsReady ? 'footer-loaded' : 'footer-loading'}
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.sm },
        ]}>
        <Text
          style={[
            styles.poweredBy,
            { color: colors.textMuted },
            fontsReady ? null : styles.systemFallbackRegular,
          ]}>
          Powered by
        </Text>
        <Text
          style={[
            styles.publisher,
            { color: colors.text },
            fontsReady ? null : styles.systemFallbackBold,
          ]}>
          Affinitec
        </Text>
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
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
  },
  logo: {
    width: 180,
    height: 180,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h1,
    alignSelf: 'stretch',
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    letterSpacing: 0,
  },
  tagline: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    alignSelf: 'stretch',
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
  spinner: {
    marginTop: Spacing.lg,
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    gap: 2,
  },
  poweredBy: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    alignSelf: 'stretch',
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    letterSpacing: 0,
  },
  publisher: {
    ...Typography.bodyBold,
    fontSize: 15,
    lineHeight: 22,
    alignSelf: 'stretch',
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    letterSpacing: 0,
  },
  systemFallbackBold: {
    fontFamily: undefined,
    fontWeight: '700',
  },
  systemFallbackRegular: {
    fontFamily: undefined,
    fontWeight: '500',
  },
});
