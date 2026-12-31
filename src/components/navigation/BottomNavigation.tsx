import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { FontFamily, Layout, Radius, Shadows, Spacing } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { triggerSelectionHaptic } from '@/utils/haptics';

type TabBarRenderer = NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>;
export type BottomNavigationProps = Parameters<TabBarRenderer>[0];

type McIconName = keyof typeof MaterialCommunityIcons.glyphMap;

interface TabMeta {
  label: string;
  activeIcon: McIconName;
  inactiveIcon: McIconName;
  a11yLabel: string;
}

const TAB_META: Record<string, TabMeta> = {
  index: {
    label: 'Home',
    activeIcon: 'home-variant',
    inactiveIcon: 'home-variant-outline',
    a11yLabel: 'Home tab',
  },
  learn: {
    label: 'Learn',
    activeIcon: 'map',
    inactiveIcon: 'map-outline',
    a11yLabel: 'Learn tab',
  },
  practice: {
    label: 'Practice',
    activeIcon: 'dumbbell',
    inactiveIcon: 'dumbbell',
    a11yLabel: 'Practice tab',
  },
  speaking: {
    label: 'Speaking',
    activeIcon: 'microphone',
    inactiveIcon: 'microphone-outline',
    a11yLabel: 'Speaking tab',
  },
  profile: {
    label: 'Profile',
    activeIcon: 'account',
    inactiveIcon: 'account-outline',
    a11yLabel: 'Profile tab',
  },
};

const ACTIVE_PILL_BG_LIGHT = '#E7F5E9';
const ACTIVE_PILL_BG_DARK = '#1F3A2B';
const ACTIVE_FG_LIGHT = '#245C46';
const ACTIVE_FG_DARK = '#58CC78';
const INACTIVE_FG = '#929994';
const BAR_INNER_PADDING = 6;

interface TabItemProps {
  meta: TabMeta;
  isFocused: boolean;
  activeColor: string;
  inactiveColor: string;
  onPress: () => void;
  onLongPress: () => void;
  testID?: string;
}

function BottomNavItem({
  meta,
  isFocused,
  activeColor,
  inactiveColor,
  onPress,
  onLongPress,
  testID,
}: TabItemProps) {
  const scale = useSharedValue(isFocused ? 1 : 0.96);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1 : 0.96, { damping: 18, stiffness: 280 });
  }, [isFocused, scale]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const fg = isFocused ? activeColor : inactiveColor;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={meta.a11yLabel}
      testID={testID}
      android_ripple={{ color: 'rgba(36, 92, 70, 0.08)', borderless: true, radius: 34 }}
      style={styles.tabItem}>
      <Animated.View style={[styles.itemContent, iconStyle]}>
        <MaterialCommunityIcons
          name={isFocused ? meta.activeIcon : meta.inactiveIcon}
          size={22}
          color={fg}
        />
        <Text
          style={[
            styles.label,
            {
              color: fg,
              fontFamily: isFocused ? FontFamily.extraBold : FontFamily.medium,
            },
          ]}
          numberOfLines={1}>
          {meta.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

/**
 * Reusable floating pill bottom navigation bar for Nihongo Quest.
 * Uses normal-flow outer spacing above Android system navigation insets so it
 * visually floats over the warm cream canvas without ever overlapping scrollable content.
 */
export function BottomNavigation({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomNavigationProps) {
  const { colors, isDark } = useColorTheme();
  const [innerWidth, setInnerWidth] = useState(0);

  const tabCount = state.routes.length;
  const slotWidth = tabCount > 0 && innerWidth > 0 ? innerWidth / tabCount : 0;

  const translateX = useSharedValue(0);
  const pillOpacity = useSharedValue(0);

  useEffect(() => {
    if (slotWidth > 0) {
      translateX.value = withSpring(state.index * slotWidth, {
        damping: 20,
        stiffness: 240,
        mass: 0.85,
      });
      pillOpacity.value = withTiming(1, { duration: 180 });
    }
  }, [pillOpacity, slotWidth, state.index, translateX]);

  const slidingPillStyle = useAnimatedStyle(() => ({
    width: slotWidth,
    opacity: pillOpacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    const measured = event.nativeEvent.layout.width;
    if (measured > 0 && measured !== innerWidth) {
      setInnerWidth(measured);
      // Snap immediately on first measurement to avoid flying in from left
      if (innerWidth === 0) {
        translateX.value = (measured / Math.max(1, tabCount)) * state.index;
      }
    }
  };

  const activePillBg = isDark ? ACTIVE_PILL_BG_DARK : ACTIVE_PILL_BG_LIGHT;
  const activeColor = isDark ? ACTIVE_FG_DARK : ACTIVE_FG_LIGHT;
  const inactiveColor = isDark ? '#8E9791' : INACTIVE_FG;

  return (
    <View
      style={[
        styles.outerContainer,
        {
          backgroundColor: colors.background,
          paddingBottom: Math.max(insets.bottom, Spacing.md),
        },
      ]}>
      <View
        style={[
          styles.floatingPill,
          Shadows.floating,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
        accessibilityRole="tablist">
        <View style={styles.track} onLayout={handleTrackLayout}>
          {slotWidth > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.activeIndicatorWrap,
                slidingPillStyle,
              ]}>
              <View style={[styles.activeIndicator, { backgroundColor: activePillBg }]}>
                <View style={[styles.activeDot, { backgroundColor: activeColor }]} />
              </View>
            </Animated.View>
          ) : null}

          {state.routes.map((route, index) => {
            const isFocused = state.index === index;
            const { options } = descriptors[route.key];
            const meta: TabMeta = TAB_META[route.name] ?? {
              label: options.title ?? route.name,
              activeIcon: 'circle',
              inactiveIcon: 'circle-outline',
              a11yLabel: options.tabBarAccessibilityLabel ?? route.name,
            };

            const handlePress = () => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                triggerSelectionHaptic();
                navigateToTab(route.key);
              }
            };

            const handleLongPress = () => {
              emitter.emit({
                type: 'tabLongPress',
                target: route.key,
              });
            };

            return (
              <BottomNavItem
                key={route.key}
                meta={meta}
                isFocused={isFocused}
                activeColor={activeColor}
                inactiveColor={inactiveColor}
                onPress={handlePress}
                onLongPress={handleLongPress}
                testID={options.tabBarButtonTestID}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    paddingHorizontal: Spacing.md + 2,
    paddingTop: Spacing.sm,
    alignItems: 'center',
  },
  floatingPill: {
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    padding: BAR_INNER_PADDING,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  activeIndicatorWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    paddingHorizontal: 2,
  },
  activeIndicator: {
    flex: 1,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 3,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    opacity: 0.75,
  },
  tabItem: {
    flex: 1,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  itemContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingBottom: 4,
  },
  label: {
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.1,
  },
});
