import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Card, LoadingState, ProgressBar, ScreenHeader } from '@/components/ui';
import { Layout, Radius, Spacing, Typography } from '@/constants/designSystem';
import { useAchievements } from '@/features/gamification';
import { useColorTheme } from '@/hooks/useColorTheme';

export default function AchievementsScreen() {
  const { colors } = useColorTheme();
  const { data: achievements, isLoading } = useAchievements();

  if (isLoading || !achievements) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingState message="Loading achievements..." />
      </SafeAreaView>
    );
  }

  const unlockedCount = achievements.filter((item) => item.unlocked).length;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Achievements"
          subtitle={`${unlockedCount} of ${achievements.length} badges earned`}
          showBack
        />

        <View style={styles.list}>
          {achievements.map((item) => {
            const ratio = item.target > 0 ? item.progress / item.target : 0;
            const iconName = (
              ['sparkles', 'flame', 'trophy', 'brush', 'mic'].includes(item.icon)
                ? item.icon
                : 'star'
            ) as keyof typeof Ionicons.glyphMap;

            return (
              <Card
                key={item.id}
                variant={item.unlocked ? 'highlightSoft' : 'default'}
                style={styles.card}>
                <View style={styles.row}>
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor: item.unlocked
                          ? colors.highlightStrong
                          : colors.surfaceMuted,
                      },
                    ]}>
                    <Ionicons
                      name={iconName}
                      size={26}
                      color={item.unlocked ? colors.textOnPrimary : colors.textMuted}
                    />
                  </View>
                  <View style={styles.textCol}>
                    <View style={styles.titleRow}>
                      <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                      <Badge
                        label={item.unlocked ? 'Unlocked' : `+${item.xpBonus} XP`}
                        tone={item.unlocked ? 'primary' : 'highlight'}
                      />
                    </View>
                    <Text style={[styles.desc, { color: colors.textSecondary }]}>
                      {item.description}
                    </Text>
                    <ProgressBar
                      progress={ratio}
                      color={item.unlocked ? colors.primaryBright : colors.highlightStrong}
                      height={8}
                    />
                    <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                      {item.progress} / {item.target}
                    </Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: Layout.screenPadding,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    padding: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    gap: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.bodyBold,
    flex: 1,
  },
  desc: {
    ...Typography.label,
    fontWeight: '400',
  },
  progressText: {
    ...Typography.caption,
  },
});
