import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';
import { GrammarPoint } from '@/types/learning';

export interface GrammarCardProps {
  point: GrammarPoint;
}

export function GrammarCard({ point }: GrammarCardProps) {
  const { colors } = useColorTheme();
  const [expanded, setExpanded] = useState(false);

  return (
    <Card
      onPress={() => setExpanded((prev) => !prev)}
      accessibilityLabel={`${point.pattern}, ${point.title}`}
      accessibilityHint={expanded ? 'Collapses examples' : 'Expands explanation and examples'}
      style={styles.card}>
      <View style={styles.headerRow}>
        <Badge label={point.level} tone="info" />
        <Text style={[styles.toggle, { color: colors.info }]}>
          {expanded ? 'Hide details' : 'View examples'}
        </Text>
      </View>

      <Text style={[styles.pattern, { color: colors.text }]}>{point.pattern}</Text>
      <Text style={[styles.title, { color: colors.info }]}>{point.title}</Text>
      <Text style={[styles.summary, { color: colors.textSecondary }]}>{point.summary}</Text>

      {expanded ? (
        <View style={[styles.details, { borderTopColor: colors.border }]}>
          <Text style={[styles.explanation, { color: colors.text }]}>{point.explanation}</Text>
          {point.examples.map((example, idx) => (
            <View
              key={`${point.id}-ex-${idx}`}
              style={[styles.exampleCard, { backgroundColor: colors.infoSoft }]}>
              <Text style={[styles.exampleJp, { color: colors.text }]}>{example.japanese}</Text>
              <Text style={[styles.exampleRomaji, { color: colors.info }]}>{example.romaji}</Text>
              <Text style={[styles.exampleEn, { color: colors.textSecondary }]}>
                {example.english}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  toggle: {
    ...Typography.caption,
  },
  pattern: {
    ...Typography.h1,
  },
  title: {
    ...Typography.bodyBold,
  },
  summary: {
    ...Typography.body,
  },
  details: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    gap: Spacing.sm,
  },
  explanation: {
    ...Typography.body,
  },
  exampleCard: {
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 2,
  },
  exampleJp: {
    ...Typography.bodyBold,
  },
  exampleRomaji: {
    ...Typography.label,
  },
  exampleEn: {
    ...Typography.label,
    fontWeight: '400',
  },
});
