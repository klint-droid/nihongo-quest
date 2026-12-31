import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, MochiMascot, ProgressBar } from '@/components/ui';
import { DAILY_GOAL_OPTIONS } from '@/constants/config';
import { FontFamily, Palette, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { authApi } from '@/services/api/authApi';
import { useAuthStore, useGamificationStore } from '@/stores';
import { triggerSelectionHaptic, triggerSuccessHaptic } from '@/utils/haptics';

export interface DailyGoalCardProps {
  todayXp: number;
  dailyXpTarget: number;
  ratio: number;
  percent: number;
  isGoalMet: boolean;
}

export function DailyGoalCard({
  todayXp,
  dailyXpTarget,
  ratio,
  percent,
  isGoalMet,
}: DailyGoalCardProps) {
  const { colors, isDark } = useColorTheme();
  const user = useAuthStore((state) => state.user);
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const setUserProfile = useAuthStore((state) => state.setUserProfile);
  const setDailyXpTarget = useGamificationStore((state) => state.setDailyXpTarget);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMinutes, setSelectedMinutes] = useState(user.dailyGoalMinutes);
  const [isSaving, setIsSaving] = useState(false);

  const bonusXp = Math.max(0, todayXp - dailyXpTarget);
  const metBg = isDark ? '#1D3327' : Palette.greenLight;
  const metInk = isDark ? '#6FE092' : Palette.forest;
  const metSubInk = isDark ? '#C8E9D2' : Palette.inkSecondary;

  const openModal = () => {
    setSelectedMinutes(user.dailyGoalMinutes);
    setModalVisible(true);
  };

  const handleSaveGoal = async () => {
    const option =
      DAILY_GOAL_OPTIONS.find((item) => item.minutes === selectedMinutes) ?? DAILY_GOAL_OPTIONS[1];
    setIsSaving(true);
    try {
      if (isSignedIn) {
        const updated = await authApi.updateProfile({
          dailyGoalMinutes: option.minutes,
          dailyXpTarget: option.xpTarget,
        });
        setUserProfile(updated);
      } else {
        setUserProfile({
          dailyGoalMinutes: option.minutes,
          dailyXpTarget: option.xpTarget,
        });
      }
      setDailyXpTarget(option.xpTarget);
      triggerSuccessHaptic();
      setModalVisible(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Card
        padding={Spacing.md + 2}
        onPress={openModal}
        elevated={!isGoalMet}
        accessibilityLabel={
          isGoalMet
            ? `Daily goal met with ${todayXp} XP. Tap to adjust daily goal.`
            : `Daily goal ${percent}% complete, ${todayXp} of ${dailyXpTarget} XP. Tap to adjust.`
        }
        style={[
          styles.card,
          isGoalMet
            ? {
                backgroundColor: metBg,
                borderColor: isDark ? 'rgba(88, 204, 120, 0.35)' : 'rgba(36, 92, 70, 0.12)',
                borderWidth: 1,
              }
            : null,
        ]}>
        {/* Top Row: Badge + compact status pill */}
        <View style={styles.topRow}>
          <Badge
            label={isGoalMet ? 'Goal met!' : 'Daily Goal'}
            tone={isGoalMet ? 'forest' : 'info'}
            icon={isGoalMet ? 'checkmark-circle' : undefined}
          />
          {!isGoalMet ? (
            <Text style={[styles.pctText, { color: colors.primary }]}>{percent}%</Text>
          ) : (
            <Ionicons name="sparkles" size={16} color={Palette.yellowDeep} />
          )}
        </View>

        {/* Center Mascot with soft halo */}
        <View style={styles.mascotCenter}>
          <View
            style={[
              styles.halo,
              {
                backgroundColor: isGoalMet
                  ? isDark
                    ? 'rgba(255,255,255,0.1)'
                    : 'rgba(255,255,255,0.88)'
                  : colors.surfaceWarm,
              },
            ]}>
            <MochiMascot size={54} mood={isGoalMet ? 'cheering' : 'happy'} />
          </View>
        </View>

        {/* Bottom Progress & Bonus Readout */}
        <View style={styles.bottomBlock}>
          {isGoalMet ? (
            <>
              <Text style={[styles.xpHero, { color: metInk }]}>{todayXp} XP</Text>
              <Text style={[styles.subCaption, { color: metSubInk }]} numberOfLines={1}>
                {bonusXp > 0 ? `+${bonusXp} bonus • Tap to adjust` : 'Streak safe! Tap to adjust'}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.xpProgress, { color: colors.text }]}>
                {todayXp}
                <Text style={[styles.xpTarget, { color: colors.textMuted }]}>
                  {' '}
                  / {dailyXpTarget} XP
                </Text>
              </Text>
              <ProgressBar
                progress={ratio}
                height={8}
                color={colors.primaryBright}
                accessibilityLabel={`Daily XP goal ${percent}% complete`}
              />
              <Text style={[styles.subCaption, { color: colors.textMuted }]} numberOfLines={1}>
                Tap to adjust goal
              </Text>
            </>
          )}
        </View>
      </Card>

      {/* Adjust Daily Goal Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalTitle, { color: colors.text }]}>Daily Goal</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                  Pick a pace that fits your day
                </Text>
              </View>
              <Pressable
                onPress={() => setModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close daily goal modal"
                hitSlop={8}
                style={[styles.closeBtn, { backgroundColor: colors.surfaceWarm }]}>
                <Ionicons name="close" size={20} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.optionsList}>
              {DAILY_GOAL_OPTIONS.map((option) => {
                const active = selectedMinutes === option.minutes;
                return (
                  <Pressable
                    key={option.minutes}
                    onPress={() => {
                      triggerSelectionHaptic();
                      setSelectedMinutes(option.minutes);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    style={[
                      styles.optionRow,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surfaceWarm,
                        borderColor: active ? colors.primaryBright : 'transparent',
                      },
                    ]}>
                    <View style={styles.optionTextCol}>
                      <Text style={[styles.optionTitle, { color: colors.text }]}>
                        {option.label} — {option.description}
                      </Text>
                      <Text style={[styles.optionSub, { color: colors.textSecondary }]}>
                        {option.xpTarget} XP target per day
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={active ? colors.primary : colors.borderStrong}
                    />
                  </Pressable>
                );
              })}
            </View>

            <Button
              title="Save Goal"
              variant="primary"
              pill
              fullWidth
              loading={isSaving}
              onPress={() => {
                void handleSaveGoal();
              }}
            />
          </Card>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 204,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  pctText: {
    ...Typography.caption,
    fontSize: 12.5,
    flexShrink: 0,
  },
  mascotCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
  },
  halo: {
    width: 78,
    height: 78,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBlock: {
    gap: 4,
    alignItems: 'center',
  },
  xpHero: {
    fontFamily: FontFamily.extraBold,
    fontSize: 21,
    lineHeight: 25,
    textAlign: 'center',
  },
  xpProgress: {
    ...Typography.h3,
    textAlign: 'center',
  },
  xpTarget: {
    ...Typography.label,
  },
  subCaption: {
    ...Typography.caption,
    fontSize: 10.5,
    fontFamily: Typography.label.fontFamily,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.42)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...Typography.h2,
  },
  modalSub: {
    ...Typography.label,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    gap: Spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  optionTextCol: {
    flex: 1,
    gap: 1,
  },
  optionTitle: {
    ...Typography.bodyBold,
  },
  optionSub: {
    ...Typography.caption,
    fontFamily: Typography.label.fontFamily,
  },
});
