import React, { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import { useGetCampaignReportQuery } from '../../../store/api';
import { formatCount, formatTime } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M09CampaignReport() {
  const route = useRoute();
  const campaign = route.params?.campaign || {};
  const [filter, setFilter] = useState('');

  const { data, isLoading, isFetching, isError, error, refetch } = useGetCampaignReportQuery(
    campaign.id,
    { skip: !campaign.id },
  );

  const stats = data?.stats || {};
  const recipients = data?.recipients || [];
  const total = stats.total ?? campaign.total_recipients ?? 0;
  const deliveryPct = total > 0 ? Math.round(((stats.delivered || 0) / total) * 100) : 0;
  const readPct = total > 0 ? Math.round(((stats.read || 0) / total) * 100) : 0;
  const processed = total - (stats.pending || 0);

  const filtered = filter
    ? recipients.filter(r => (r.status || '').toLowerCase() === filter)
    : recipients;

  const kpiCards = [
    { label: 'Total', value: total, color: colors.textPrimary, key: '' },
    { label: 'Sent', value: stats.sent || 0, color: colors.info, key: 'sent' },
    { label: 'Delivered', value: stats.delivered || 0, color: colors.primaryDark, key: 'delivered', sub: `${deliveryPct}% rate` },
    { label: 'Read', value: stats.read || 0, color: colors.primary, key: 'read', sub: `${readPct}% rate` },
    { label: 'Failed', value: stats.failed || 0, color: colors.danger, key: 'failed' },
    { label: 'Pending', value: stats.pending || 0, color: colors.textSecondary, key: 'pending' },
  ];

  async function handleShareReport() {
    const summary = [
      `Campaign: ${campaign.name}`,
      `Status: ${campaign.status}`,
      `Total: ${total}`,
      `Sent: ${stats.sent ?? 0}`,
      `Delivered: ${stats.delivered ?? 0} (${deliveryPct}%)`,
      `Read: ${stats.read ?? 0} (${readPct}%)`,
      `Failed: ${stats.failed ?? 0}`,
      `Pending: ${stats.pending ?? 0}`,
    ].join('\n');
    await Share.share({ message: summary });
  }

  const footer = (
    <Pressable onPress={handleShareReport} style={styles.cta}>
      <Text style={styles.ctaText}>Share Report Summary</Text>
    </Pressable>
  );

  return (
    <Screen
      variant="scroll"
      header={
        <AppBar
          title={campaign.name || 'Campaign Report'}
          subtitle={campaign.status}
          showBack
          showAvatar={false}
        />
      }
      footer={footer}
      refreshing={isFetching && !isLoading}
      onRefresh={refetch}
    >
      {isLoading ? (
        <SkeletonList count={4} height={64} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load report.'} onRetry={refetch} />
      ) : (
        <>
          <View style={styles.grid}>
            {kpiCards.map(k => {
              const active = filter === k.key;
              return (
                <Pressable
                  key={k.label}
                  onPress={() => setFilter(active ? '' : k.key)}
                  style={[styles.tile, active && { borderColor: k.color, borderWidth: 2 }]}
                >
                  <View style={styles.tileTop}>
                    <Text style={styles.tileLabel}>{k.label}</Text>
                    {active ? <Text style={[styles.filteredTag, { color: k.color }]}>●</Text> : null}
                  </View>
                  <Text style={[styles.tileVal, { color: k.color }]}>{formatCount(k.value)}</Text>
                  {k.sub ? <Text style={styles.tileSub}>{k.sub}</Text> : null}
                </Pressable>
              );
            })}
          </View>

          {total > 0 ? (
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Delivery Progress</Text>
                <Text style={styles.progressMeta}>
                  {processed} / {total} processed ({deliveryPct}%)
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${deliveryPct}%` }]} />
              </View>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Recipients ({filtered.length})</Text>
          <View style={styles.list}>
            {filtered.slice(0, 100).map((r, idx) => {
              const phoneStr = String(r.phone || '').startsWith('+') ? r.phone : `+${r.phone}`;
              return (
                <View key={r.id || idx} style={styles.row}>
                  <View style={styles.rowTop}>
                    <Text style={styles.phone}>{phoneStr}</Text>
                    <View style={styles.statusPill}>
                      <Text style={styles.status}>{(r.status || 'pending').toUpperCase()}</Text>
                    </View>
                  </View>
                  <Text style={styles.times}>
                    Sent: {r.sent_at ? formatTime(r.sent_at) : '—'} · Delivered:{' '}
                    {r.delivered_at ? formatTime(r.delivered_at) : '—'} · Read:{' '}
                    {r.read_at ? formatTime(r.read_at) : '—'}
                  </Text>
                  {r.error_message ? <Text style={styles.errText}>{r.error_message}</Text> : null}
                </View>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  tile: {
    width: '31.5%',
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    gap: 2,
  },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tileLabel: { ...typography.micro, textTransform: 'uppercase' },
  filteredTag: { fontSize: 10, fontWeight: '700' },
  tileVal: { fontSize: 19, fontWeight: '700' },
  tileSub: { fontSize: 11, color: colors.textMuted },
  progressCard: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  progressMeta: { fontSize: 12, color: colors.textSecondary },
  progressTrack: { height: 6, backgroundColor: colors.bgSubtle, borderRadius: radii.pill, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radii.pill },
  sectionTitle: { ...typography.subtitle, marginBottom: spacing.sm },
  list: { gap: spacing.xs },
  row: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    gap: 4,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  phone: { ...typography.body, fontWeight: '700' },
  statusPill: {
    backgroundColor: colors.infoBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  status: { fontSize: 10, fontWeight: '700', color: colors.info },
  times: { fontSize: 11, color: colors.textSecondary },
  errText: { fontSize: 11, color: colors.danger },
  cta: {
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: colors.textInverse, fontWeight: '700', fontSize: 15 },
});
