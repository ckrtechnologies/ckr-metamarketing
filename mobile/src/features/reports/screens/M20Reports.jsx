import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import { useGetAnalyticsAllQuery } from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import { formatCount } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

const DAY_RANGES = [7, 14, 30];

export default function M20Reports() {
  const navigation = useNavigation();
  const [days, setDays] = useState(14);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetAnalyticsAllQuery(days);

  const funnel = data?.funnel || {};
  const templates = data?.templates || [];
  const campaigns = data?.campaigns || [];

  return (
    <Screen
      variant="scroll"
      header={<AppBar title="Reports" subtitle={`Last ${days} days`} showBack showAvatar={false} />}
      refreshing={isFetching && !isLoading}
      onRefresh={refetch}
    >
      <View style={styles.rangeRow}>
        {DAY_RANGES.map(d => (
          <Pressable
            key={d}
            onPress={() => setDays(d)}
            style={[styles.chip, days === d && styles.chipActive]}
          >
            <Text style={[styles.chipText, days === d && styles.chipTextActive]}>{d}d</Text>
          </Pressable>
        ))}
      </View>

      {isLoading ? (
        <SkeletonList count={4} height={72} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load reports.'} onRetry={refetch} />
      ) : (
        <>
          <View style={styles.grid}>
            {[
              { label: 'Delivery Rate', value: `${funnel.delivery_rate ?? 0}%` },
              { label: 'Delivered', value: formatCount(funnel.delivered) },
              { label: 'Read', value: formatCount(funnel.read) },
              { label: 'Failed', value: formatCount(funnel.failed) },
            ].map(item => (
              <View key={item.label} style={styles.tile}>
                <Text style={styles.tileVal}>{item.value}</Text>
                <Text style={styles.tileLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Top Templates</Text>
          <View style={styles.list}>
            {templates.slice(0, 5).map((t, idx) => (
              <View key={t.template_name || idx} style={styles.row}>
                <Text style={styles.rowTitle} numberOfLines={1}>{t.template_name}</Text>
                <Text style={styles.rowMetric}>{formatCount(t.sent_count || t.total || 0)}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, styles.sectionGap]}>Campaign Performance</Text>
          <View style={styles.list}>
            {campaigns.slice(0, 8).map(c => (
              <Pressable
                key={c.id}
                onPress={() => navigation.navigate(ROUTES.M09_CAMPAIGN_REPORT, { campaign: c })}
                style={styles.row}
              >
                <Text style={styles.rowTitle} numberOfLines={1}>{c.name}</Text>
                <Text style={styles.rowMetric}>{formatCount(c.delivered_count || 0)}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  rangeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  chipActive: { backgroundColor: colors.primaryBg, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  chipTextActive: { color: colors.primaryDark },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.xl },
  tile: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    gap: 2,
  },
  tileVal: { ...typography.title },
  tileLabel: { ...typography.caption },
  sectionTitle: { ...typography.subtitle, marginBottom: spacing.sm },
  sectionGap: { marginTop: spacing.xl },
  list: { gap: spacing.xs },
  row: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowTitle: { ...typography.body, fontWeight: '600', flex: 1, marginRight: spacing.md },
  rowMetric: { ...typography.subtitle, color: colors.primaryDark },
});
