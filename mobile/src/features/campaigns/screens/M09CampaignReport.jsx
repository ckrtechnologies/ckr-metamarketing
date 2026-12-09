import React from 'react';
import { Share, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRoute } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import { useGetCampaignReportQuery } from '../../../store/api';
import { formatCount } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M09CampaignReport() {
  const route = useRoute();
  const campaign = route.params?.campaign || {};
  const { data, isLoading, isFetching, isError, error, refetch } = useGetCampaignReportQuery(
    campaign.id,
    { skip: !campaign.id },
  );

  const stats = data?.stats || {};
  const recipients = data?.recipients || [];

  async function handleShareReport() {
    const summary = [
      `Campaign: ${campaign.name}`,
      `Status: ${campaign.status}`,
      `Total: ${stats.total ?? campaign.total_recipients ?? 0}`,
      `Sent: ${stats.sent ?? 0}`,
      `Delivered: ${stats.delivered ?? 0}`,
      `Read: ${stats.read ?? 0}`,
      `Failed: ${stats.failed ?? 0}`,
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
            {[
              { label: 'Total', value: stats.total ?? campaign.total_recipients ?? 0 },
              { label: 'Delivered', value: stats.delivered ?? 0 },
              { label: 'Read', value: stats.read ?? 0 },
              { label: 'Failed', value: stats.failed ?? 0 },
            ].map(item => (
              <View key={item.label} style={styles.tile}>
                <Text style={styles.tileVal}>{formatCount(item.value)}</Text>
                <Text style={styles.tileLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Recipients ({recipients.length})</Text>
          <View style={styles.list}>
            {recipients.slice(0, 50).map((r, idx) => (
              <View key={r.id || idx} style={styles.row}>
                <Text style={styles.phone}>{r.phone}</Text>
                <Text style={styles.status}>{r.status || 'pending'}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  phone: { ...typography.body, fontWeight: '600' },
  status: { ...typography.caption, textTransform: 'capitalize', color: colors.primaryDark },
  cta: {
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: colors.textInverse, fontWeight: '700', fontSize: 15 },
});
