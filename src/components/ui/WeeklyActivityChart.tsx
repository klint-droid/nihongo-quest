import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface DailyActivityPoint {
  day: string;
  xp: number;
  isToday?: boolean;
}

export interface WeeklyActivityChartProps {
  data: DailyActivityPoint[];
  height?: number;
}

function ActivityBar({
  item,
  maxValue,
  height,
  index,
}: {
  item: DailyActivityPoint;
  maxValue: number;
  height: number;
  index: number;
}) {
  const { colors } = useColorTheme();
  const ratio = maxValue > 0 && item.xp > 0 ? Math.max(0.18, Math.min(1, item.xp / maxValue)) : 0;
  const targetHeight = item.xp > 0 ? Math.round(ratio * height) : 10;
  const animatedHeight = useSharedValue(10);

  useEffect(() => {
    animatedHeight.value = withDelay(
      index * 45,
      withSpring(targetHeight, { damping: 16, stiffness: 120 }),
    );
  }, [animatedHeight, index, targetHeight]);

  const fillStyle = useAnimatedStyle(() => ({
    height: animatedHeight.value,
  }));

  return (
    <View style={styles.column}>
      <View style={[styles.tooltipSlot, { height: 28 }]}>
        {item.isToday ? (
          <View style={[styles.tooltip, { backgroundColor: colors.text }]}>
            <Text style={[styles.tooltipText, { color: colors.background }]}>
              {item.xp} XP
            </Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.barTrack, { height }]}>
        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: item.isToday ? colors.primaryBright : colors.surfaceMuted,
            },
            fillStyle,
          ]}
        />
      </View>

      <Text
        style={[
          styles.dayLabel,
          {
            color: item.isToday ? colors.text : colors.textMuted,
            fontFamily: item.isToday ? Typography.bodyBold.fontFamily : Typography.label.fontFamily,
          },
        ]}>
        {item.day}
      </Text>
    </View>
  );
}

/**
 * Editorial rounded capsule bar chart inspired by modern 2026 learning apps.
 */
export function WeeklyActivityChart({ data, height = 104 }: WeeklyActivityChartProps) {
  const maxValue = Math.max(...data.map((d) => d.xp), 40);

  return (
    <View style={styles.row} accessibilityLabel="Weekly XP activity chart">
      {data.map((item, idx) => (
        <ActivityBar key={item.day} item={item} maxValue={maxValue} height={height} index={idx} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    paddingTop: Spacing.xs,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  tooltipSlot: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: 64,
  },
  tooltip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  tooltipText: {
    ...Typography.caption,
    fontSize: 10.5,
  },
  barTrack: {
    width: '100%',
    maxWidth: 34,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: '100%',
    borderRadius: Radius.pill,
  },
  dayLabel: {
    ...Typography.caption,
    fontSize: 11,
  },
});
