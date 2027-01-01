import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Card, ScreenHeader } from '@/components/ui';
import { Layout, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

interface LicenseEntry {
  name: string;
  version: string;
  license: string;
  note?: string;
}

const KEY_LIBRARIES: ReadonlyArray<LicenseEntry> = [
  { name: 'React & React DOM', version: '19.3.0', license: 'MIT' },
  { name: 'React Native', version: '0.88.2', license: 'MIT' },
  { name: 'Expo SDK & Modules', version: '58.x', license: 'MIT' },
  { name: 'Expo Router', version: '58.1.2', license: 'MIT' },
  {
    name: 'Nunito Font (@expo-google-fonts/nunito)',
    version: '0.4.2',
    license: 'MIT AND OFL-1.1',
    note: 'Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito). Font software licensed under SIL Open Font License 1.1.',
  },
  { name: '@shopify/react-native-skia', version: '2.14.0', license: 'MIT' },
  { name: '@react-native-google-signin/google-signin', version: '17.0.0', license: 'MIT' },
  { name: '@tanstack/react-query', version: '5.109.0', license: 'MIT' },
  { name: 'Axios', version: '1.23.0', license: 'MIT' },
  { name: 'Zustand', version: '5.1.1', license: 'MIT' },
  { name: 'React Hook Form & Resolvers', version: '7.94.0 / 7.1.2', license: 'MIT' },
  { name: 'Zod', version: '4.6.7', license: 'MIT' },
  { name: 'React Native Reanimated & Worklets', version: '4.7.1 / 0.13.3', license: 'MIT' },
  { name: 'React Native Gesture Handler', version: '3.3.0', license: 'MIT' },
  { name: 'React Native Safe Area Context', version: '5.11.1', license: 'MIT' },
  { name: 'React Native Screens', version: '4.31.0', license: 'MIT' },
  { name: 'lightningcss (build tool)', version: '1.33.0', license: 'MPL-2.0' },
  { name: 'node-forge (elected license)', version: '1.7.0', license: 'BSD-3-Clause' },
  { name: 'xcode (Apache Cordova NOTICE)', version: '4.0.0', license: 'Apache-2.0' },
];

export default function OpenSourceLicensesScreen() {
  const { colors } = useColorTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Open Source Licenses"
          subtitle="Third-party notices & font attribution"
          showBack
        />

        <Card padding={Spacing.md} style={styles.summaryCard}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>Nihongo Quest</Text>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
            Copyright (c) 2026-2027 Nihongo Quest. All rights reserved. Nihongo Quest is built with
            open-source software whose authors and contributors retain their respective copyrights.
            Full notices and license texts are available in THIRD_PARTY_NOTICES.md in the app
            repository.
          </Text>
        </Card>

        <Card padding={Spacing.md} style={styles.summaryCard}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>
            Nunito Font License (SIL OFL 1.1)
          </Text>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
            Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito).
            Licensed under the SIL Open Font License, Version 1.1 (http://scripts.sil.org/OFL).
            The font software may be bundled and redistributed with this app, and may not be sold
            by itself.
          </Text>
        </Card>

        <Card padding={Spacing.md} style={styles.summaryCard}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>
            Kanji Data Attribution (CC BY-SA 3.0)
          </Text>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
            JLPT kanji readings, meanings, and stroke counts are sourced via kanjiapi.dev and
            derived from the KANJIDIC2 dictionary file, property of the Electronic Dictionary
            Research and Development Group (EDRDG, edrdg.org), used in conformance with its
            Creative Commons Attribution-ShareAlike 3.0 Unported (CC BY-SA 3.0) license.
          </Text>
        </Card>

        <View style={styles.list}>
          {KEY_LIBRARIES.map((item) => (
            <Card key={item.name} padding={Spacing.md} style={styles.itemCard}>
              <View style={styles.itemTop}>
                <Text style={[styles.itemName, { color: colors.text }]}>{item.name}</Text>
                <Badge label={item.license} tone="neutral" />
              </View>
              <Text style={[styles.itemVersion, { color: colors.textMuted }]}>
                Version {item.version}
              </Text>
              {item.note ? (
                <Text style={[styles.bodyText, { color: colors.textSecondary }]}>{item.note}</Text>
              ) : null}
            </Card>
          ))}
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
  summaryCard: {
    gap: Spacing.xs + 2,
  },
  summaryTitle: {
    ...Typography.bodyBold,
  },
  bodyText: {
    ...Typography.caption,
    lineHeight: 20,
    fontWeight: '400',
  },
  list: {
    gap: Spacing.sm,
  },
  itemCard: {
    gap: 4,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  itemName: {
    ...Typography.bodyBold,
    fontSize: 14,
    flex: 1,
  },
  itemVersion: {
    ...Typography.caption,
    fontSize: 11,
  },
});
