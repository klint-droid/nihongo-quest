import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { FontFamily, Radius, Spacing, TouchTarget, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import {
  formatReminderTime,
  ReminderPreferences,
  WEEKDAY_OPTIONS,
  WeekdayNumber,
} from '@/services/notifications/reminderService';
import { triggerSelectionHaptic } from '@/utils/haptics';

export interface ReminderPickerProps {
  value: ReminderPreferences;
  onChange: (patch: Partial<ReminderPreferences>) => void;
}

const TIME_PRESETS = [
  { label: 'Morning', hour: 8, minute: 0 },
  { label: 'Lunch', hour: 12, minute: 30 },
  { label: 'Evening', hour: 19, minute: 0 },
  { label: 'Night', hour: 21, minute: 0 },
] as const;

export function ReminderPicker({ value, onChange }: ReminderPickerProps) {
  const { colors } = useColorTheme();

  const toggleDay = (day: WeekdayNumber) => {
    triggerSelectionHaptic();
    const exists = value.weekdays.includes(day);
    const nextDays = exists
      ? value.weekdays.filter((item) => item !== day)
      : [...value.weekdays, day];
    onChange({ weekdays: nextDays });
  };

  const stepHour = (delta: number) => {
    triggerSelectionHaptic();
    onChange({ hour: (value.hour + delta + 24) % 24 });
  };

  const stepMinute = (delta: number) => {
    triggerSelectionHaptic();
    const nextMin = (value.minute + delta + 60) % 60;
    onChange({ minute: nextMin });
  };

  return (
    <View style={styles.container}>
      {/* Enable toggle card */}
      <Card padding={Spacing.md} style={styles.toggleCard}>
        <View style={styles.toggleRow}>
          <View style={[styles.bellBox, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="notifications" size={20} color={colors.primary} />
          </View>
          <View style={styles.toggleText}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily Study Reminders</Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Gentle nudge to protect your streak
            </Text>
          </View>
          <Switch
            value={value.enabled}
            onValueChange={(enabled) => {
              triggerSelectionHaptic();
              onChange({ enabled });
            }}
            trackColor={{ false: colors.surfaceMuted, true: colors.primaryBright }}
            thumbColor={colors.surface}
            accessibilityLabel="Enable daily study reminders"
          />
        </View>
      </Card>

      {/* Time picker card */}
      <Card
        padding={Spacing.lg}
        style={[styles.sectionCard, !value.enabled ? styles.dimmed : null]}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>REMINDER TIME</Text>
        <View style={styles.timeStepperRow}>
          <Pressable
            disabled={!value.enabled}
            onPress={() => stepHour(-1)}
            accessibilityRole="button"
            accessibilityLabel="Decrease hour"
            style={[styles.stepBtn, { backgroundColor: colors.surfaceWarm }]}>
            <Ionicons name="remove" size={20} color={colors.text} />
          </Pressable>

          <Text style={[styles.timeDisplay, { color: colors.primary }]}>
            {formatReminderTime(value.hour, value.minute)}
          </Text>

          <Pressable
            disabled={!value.enabled}
            onPress={() => stepHour(1)}
            accessibilityRole="button"
            accessibilityLabel="Increase hour"
            style={[styles.stepBtn, { backgroundColor: colors.surfaceWarm }]}>
            <Ionicons name="add" size={20} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.minuteRow}>
          <Pressable
            disabled={!value.enabled}
            onPress={() => stepMinute(-15)}
            style={[styles.minChip, { backgroundColor: colors.surfaceWarm }]}>
            <Text style={[styles.minChipText, { color: colors.text }]}>−15 min</Text>
          </Pressable>
          <Pressable
            disabled={!value.enabled}
            onPress={() => stepMinute(15)}
            style={[styles.minChip, { backgroundColor: colors.surfaceWarm }]}>
            <Text style={[styles.minChipText, { color: colors.text }]}>+15 min</Text>
          </Pressable>
        </View>

        <View style={styles.presetsRow}>
          {TIME_PRESETS.map((preset) => {
            const active = value.hour === preset.hour && value.minute === preset.minute;
            return (
              <Pressable
                key={preset.label}
                disabled={!value.enabled}
                onPress={() => {
                  triggerSelectionHaptic();
                  onChange({ hour: preset.hour, minute: preset.minute });
                }}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surfaceWarm,
                    borderColor: active ? colors.primaryBright : 'transparent',
                  },
                ]}>
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Weekday selection card */}
      <Card
        padding={Spacing.lg}
        style={[styles.sectionCard, !value.enabled ? styles.dimmed : null]}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>LEARNING DAYS</Text>
        <View style={styles.daysRow}>
          {WEEKDAY_OPTIONS.map((day) => {
            const selected = value.weekdays.includes(day.value);
            return (
              <Pressable
                key={day.value}
                disabled={!value.enabled}
                onPress={() => toggleDay(day.value)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected, disabled: !value.enabled }}
                accessibilityLabel={day.label}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: selected ? colors.primary : colors.surfaceWarm,
                  },
                ]}>
                <Text
                  style={[
                    styles.dayText,
                    { color: selected ? '#FFFFFF' : colors.textSecondary },
                  ]}>
                  {day.short}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.daysHint, { color: colors.textSecondary }]}>
          {value.weekdays.length === 0
            ? 'Pick at least one day to receive reminders.'
            : `Scheduled for ${value.weekdays.length} day${value.weekdays.length === 1 ? '' : 's'} each week.`}
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  toggleCard: {
    borderRadius: Radius.xl,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  bellBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: {
    flex: 1,
  },
  cardTitle: {
    ...Typography.bodyBold,
  },
  cardSub: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
  sectionCard: {
    gap: Spacing.md,
  },
  dimmed: {
    opacity: 0.55,
  },
  sectionLabel: {
    ...Typography.caption,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  timeStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeDisplay: {
    fontFamily: FontFamily.extraBold,
    fontSize: 30,
    letterSpacing: -0.5,
  },
  minuteRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  minChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  minChipText: {
    ...Typography.caption,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  presetChip: {
    flex: 1,
    minWidth: 72,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  presetText: {
    ...Typography.caption,
    fontSize: 11.5,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 44,
    minHeight: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    ...Typography.caption,
  },
  daysHint: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
    textAlign: 'center',
  },
});
