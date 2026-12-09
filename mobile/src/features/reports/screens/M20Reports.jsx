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

const DAY_RANGES = [
  { days: 7, label: '7d' },
  { days: 14, label: '14d' },
  { days: 30, label: '30d' },
  { days: 90, label: 'All Time' },
];

export default function M20Reports() {
  const navigation = useNavigation();
  const [days, setDays] = useState(90);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetAnalyticsAllQuery(days);

  const funnel = data?.funnel || {};
  const templates = data?.templates || [];
  const campaigns = data?.campaigns || [];
  const sentTotal = (funnel.sent || 0) + (funnel.delivered || 0) + (funnel.read || 0);
  const deliveredTotal = (funnel.delivered || 0) + (funnel.read || 0);
  const activeLabel = DAY_RANGES.find(r => r.days === days)?.label || `${days}d`;

  return (
    <Screen
      variant="scroll"
      header={
        <AppBar
          title="Reports"
          subtitle={days === 90 ? 'All Time' : `Last ${activeLabel}`}
          showBack
          showAvatar={false}
        />
      }
      refreshing={isFetching && !isLoading}
      onRefresh={refetch}
    >
      <View style={styles.rangeRow}>
        {DAY_RANGES.map(r => (
          <Pressable
            key={r.days}
            onPress={() => setDays(r.days)}
            style={[styles.chip, days === r.days && styles.chipActive]}
          >
            <Text style={[styles.chipText, days === r.days && styles.chipTextActive]}>
              {r.label}
            </Text>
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
              { label: 'Total Sent', value: formatCount(sentTotal) },
              { label: 'Delivered', value: `${formatCount(deliveredTotal)} (${funnel.delivery_rate ?? 0}%)` },
              { label: 'Read', value: `${formatCount(funnel.read)} (${funnel.read_rate ?? 0}%)` },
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
            {templates.slice(0, 8).map((t, idx) => (
              <View key={t.template_name || idx} style={styles.row}>
                <View style={styles.rowLeft}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{t.template_name}</Text>
                  <Text style={styles.rowSub}>
                    {t.campaigns || 0} campaigns · {t.delivery_rate ?? 0}% delivered
                  </Text>
                </View>
                <Text style={styles.rowMetric}>{formatCount(t.total_sent || 0)}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, styles.sectionGap]}>Campaign Performance</Text>
          <View style={styles.list}>
            {campaigns.slice(0, 10).map(c => (
              <Pressable
                key={c.id}
                onPress={() => navigation.navigate(ROUTES.M09_CAMPAIGN_REPORT, { campaign: c })}
                style={styles.row}
              >
                <View style={styles.rowLeft}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{c.name}</Text>
                  <Text style={styles.rowSub}>
                    {c.status || 'draft'} · {c.delivery_rate ?? 0}% delivered
                  </Text>
                </View>
                <Text style={styles.rowMetric}>
                  {formatCount(c.total_recipients || c.sent || 0)}
                </Text>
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
  tileVal: { ...typography.subtitle, fontSize: 18 },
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
  rowLeft: { flex: 1, marginRight: spacing.md, gap: 2 },
  rowTitle: { ...typography.body, fontWeight: '600' },
  rowSub: { ...typography.micro },
  rowMetric: { ...typography.subtitle, color: colors.primaryDark },
});
