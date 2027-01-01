import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import React from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { triggerLightImpact } from '@/utils/haptics';

export interface AboutModalProps {
  visible: boolean;
  onClose: () => void;
}

export function AboutModal({ visible, onClose }: AboutModalProps) {
  const { colors } = useColorTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const openLegal = (path: '/terms' | '/privacy') => {
    triggerLightImpact();
    onClose();
    router.push(path);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            Shadows.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => undefined}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
              <Image
                source={require('../../../assets/images/splash-icon.png')}
                style={styles.iconImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: colors.text }]}>About Nihongo Quest</Text>
              <Text style={[styles.version, { color: colors.textMuted }]}>Version {version}</Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Nihongo Quest is your gamified companion for learning Japanese from JLPT N5 to N1
            through interactive lessons, writing, and speaking practice.
          </Text>

          {/* Legal & Privacy */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              LEGAL AND PRIVACY
            </Text>
            <View
              style={[
                styles.groupBox,
                { backgroundColor: colors.surfaceWarm, borderColor: colors.border },
              ]}>
              <Pressable
                onPress={() => openLegal('/terms')}
                accessibilityRole="button"
                accessibilityLabel="Terms and Conditions"
                style={({ pressed }) => [
                  styles.linkRow,
                  { opacity: pressed ? 0.72 : 1 },
                ]}>
                <View style={[styles.rowIcon, { backgroundColor: Palette.greenLight }]}>
                  <Ionicons name="document-text-outline" size={20} color={Palette.forest} />
                </View>
                <Text style={[styles.linkLabel, { color: colors.text }]}>
                  Terms and Conditions
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>

              <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

              <Pressable
                onPress={() => openLegal('/privacy')}
                accessibilityRole="button"
                accessibilityLabel="Privacy Policy"
                style={({ pressed }) => [
                  styles.linkRow,
                  { opacity: pressed ? 0.72 : 1 },
                ]}>
                <View style={[styles.rowIcon, { backgroundColor: Palette.greenLight }]}>
                  <Ionicons name="shield-checkmark-outline" size={20} color={Palette.forest} />
                </View>
                <Text style={[styles.linkLabel, { color: colors.text }]}>Privacy Policy</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>

          {/* Team */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>THE TEAM</Text>
            <View
              style={[
                styles.teamBox,
                { backgroundColor: colors.surfaceWarm, borderColor: colors.border },
              ]}>
              <View style={styles.teamRow}>
                <Text style={[styles.roleText, { color: colors.textMuted }]}>Publisher</Text>
                <Text style={[styles.nameText, { color: colors.text }]}>Affinitec</Text>
              </View>
              <View style={styles.teamRow}>
                <Text style={[styles.roleText, { color: colors.textMuted }]}>Developer</Text>
                <Text style={[styles.nameText, { color: colors.text }]}>Klint M. Ruales</Text>
              </View>
            </View>
          </View>

          <Button title="Close" variant="primary" pill fullWidth onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 28, 22, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    borderRadius: Radius.xl + 4,
    padding: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconImage: {
    width: 48,
    height: 48,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.h2,
  },
  version: {
    ...Typography.caption,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  description: {
    ...Typography.label,
    fontWeight: '400',
    lineHeight: 21,
  },
  section: {
    gap: Spacing.xs + 2,
  },
  sectionLabel: {
    ...Typography.caption,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  groupBox: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 5,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkLabel: {
    ...Typography.bodyBold,
    flex: 1,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.md + 40 + Spacing.md,
  },
  teamBox: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm + 2,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  roleText: {
    ...Typography.label,
    fontWeight: '500',
  },
  nameText: {
    ...Typography.bodyBold,
    textAlign: 'right',
    flexShrink: 1,
  },
});
