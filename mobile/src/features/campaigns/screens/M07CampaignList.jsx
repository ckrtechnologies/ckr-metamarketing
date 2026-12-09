import React, { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { IconPlus } from '../../../shared/ui/Icons';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import Sheet from '../../../shared/ui/Sheet';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import EmptyState from '../../../shared/ui/EmptyState';
import {
  useDeleteCampaignMutation,
  useLaunchCampaignMutation,
  useListCampaignsQuery,
  usePauseCampaignMutation,
} from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import { formatCount } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

const STATUS_FILTERS = [
  { key: '', label: 'All' },
  { key: 'draft', label: 'Draft' },
  { key: 'running', label: 'Running' },
  { key: 'paused', label: 'Paused' },
  { key: 'completed', label: 'Completed' },
];

export default function M07CampaignList() {
  const navigation = useNavigation();
  const sheetRef = useRef(null);
  const userRole = useSelector(state => state.auth.user?.role);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useListCampaignsQuery({
    status: statusFilter,
  });
  const [launchCampaign] = useLaunchCampaignMutation();
  const [pauseCampaign] = usePauseCampaignMutation();
  const [deleteCampaign] = useDeleteCampaignMutation();

  const campaigns = data?.campaigns || [];

  function openActions(c) {
    setSelectedCampaign(c);
    sheetRef.current?.present();
  }

  async function handleLaunch() {
    const c = selectedCampaign;
    sheetRef.current?.dismiss();
    if (!c) return;
    try {
      await launchCampaign(c.id).unwrap();
    } catch (err) {
      Alert.alert('Launch Failed', err?.data?.error || 'Could not launch campaign.');
    }
  }

  async function handlePause() {
    const c = selectedCampaign;
    sheetRef.current?.dismiss();
    if (!c) return;
    try {
      await pauseCampaign(c.id).unwrap();
    } catch (err) {
      Alert.alert('Pause Failed', err?.data?.error || 'Could not pause campaign.');
    }
  }

  function handleDelete() {
    const c = selectedCampaign;
    sheetRef.current?.dismiss();
    if (!c) return;
    Alert.alert('Delete Campaign', `Delete "${c.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCampaign(c.id).unwrap();
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Could not delete campaign.');
          }
        },
      },
    ]);
  }

  const addBtn = (
    <Pressable
      onPress={() => navigation.navigate(ROUTES.M08_CAMPAIGN_BUILDER)}
      style={styles.addBtn}
      hitSlop={8}
      accessibilityLabel="Create campaign"
    >
      <IconPlus size={18} color={colors.textInverse} />
    </Pressable>
  );

  return (
    <Screen variant="list" header={<AppBar title="Campaigns" rightAction={addBtn} />}>
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {STATUS_FILTERS.map(f => (
            <Pressable
              key={f.key || 'all'}
              onPress={() => setStatusFilter(f.key)}
              style={[styles.chip, statusFilter === f.key && styles.chipActive]}
            >
              <Text style={[styles.chipText, statusFilter === f.key && styles.chipTextActive]}>
                {f.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <SkeletonList count={5} height={72} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load campaigns.'} onRetry={refetch} />
      ) : campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns"
          subtitle="Create a WhatsApp broadcast campaign to reach a group."
          actionLabel="Create Campaign"
          onAction={() => navigation.navigate(ROUTES.M08_CAMPAIGN_BUILDER)}
        />
      ) : (
        <FlashList
          data={campaigns}
          keyExtractor={item => String(item.id)}
          estimatedItemSize={74}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate(ROUTES.M09_CAMPAIGN_REPORT, { campaign: item })}
              onLongPress={() => openActions(item)}
              style={styles.row}
            >
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {item.template_name} · {formatCount(item.total_recipients)} recipients
                </Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status || 'draft'}</Text>
              </View>
            </Pressable>
          )}
        />
      )}

      <Sheet sheetRef={sheetRef} snapPoints={['32%']}>
        <Text style={styles.sheetTitle} numberOfLines={1}>
          {selectedCampaign?.name || 'Campaign'}
        </Text>
        {(selectedCampaign?.status === 'draft' || selectedCampaign?.status === 'paused') ? (
          <Pressable onPress={handleLaunch} style={styles.sheetAction}>
            <Text style={styles.sheetActionText}>Launch Campaign</Text>
          </Pressable>
        ) : null}
        {selectedCampaign?.status === 'running' ? (
          <Pressable onPress={handlePause} style={styles.sheetAction}>
            <Text style={styles.sheetActionText}>Pause Campaign</Text>
          </Pressable>
        ) : null}
        {(userRole === 'owner' || userRole === 'admin') ? (
          <Pressable onPress={handleDelete} style={styles.sheetAction}>
            <Text style={[styles.sheetActionText, styles.dangerText]}>Delete Campaign</Text>
          </Pressable>
        ) : null}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBar: {
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  chips: { gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  chipActive: { backgroundColor: colors.primaryBg, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  chipTextActive: { color: colors.primaryDark },
  row: {
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowMain: { flex: 1, marginRight: spacing.md, gap: 3 },
  name: { ...typography.body, fontWeight: '700' },
  sub: { ...typography.caption },
  badge: {
    backgroundColor: colors.primaryBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
    textTransform: 'capitalize',
  },
  sheetTitle: { ...typography.subtitle, marginBottom: spacing.md },
  sheetAction: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  sheetActionText: { ...typography.body, fontWeight: '600' },
  dangerText: { color: colors.danger },
});
