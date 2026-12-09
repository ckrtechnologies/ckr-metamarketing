import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { IconPlus } from '../../../shared/ui/Icons';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import EmptyState from '../../../shared/ui/EmptyState';
import { useGetActiveWabaQuery, useListTemplatesQuery, useListWabaAccountsQuery } from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

const STATUS_FILTERS = ['ALL', 'APPROVED', 'PENDING', 'REJECTED'];

export default function M15TemplateList() {
  const navigation = useNavigation();
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data: wabaData, isLoading: loadingWaba } = useGetActiveWabaQuery();
  const { data: allWabaData, isLoading: loadingAllWaba } = useListWabaAccountsQuery();
  const wabaId = wabaData?.account?.id || allWabaData?.accounts?.[0]?.id;

  const { data, isLoading, isFetching, isError, error, refetch } = useListTemplatesQuery(wabaId, {
    skip: !wabaId,
  });

  const allTemplates = data?.templates || [];
  const templates =
    statusFilter === 'ALL'
      ? allTemplates
      : allTemplates.filter(t => (t.status || '').toUpperCase() === statusFilter);

  const addBtn = wabaId ? (
    <Pressable
      onPress={() => navigation.navigate(ROUTES.M17_TEMPLATE_BUILDER, { wabaId })}
      style={styles.addBtn}
      hitSlop={8}
      accessibilityLabel="Create template"
    >
      <IconPlus size={18} color={colors.textInverse} />
    </Pressable>
  ) : null;

  return (
    <Screen
      variant="list"
      header={<AppBar title="Templates" showBack showAvatar={false} rightAction={addBtn} />}
    >
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {STATUS_FILTERS.map(s => (
            <Pressable
              key={s}
              onPress={() => setStatusFilter(s)}
              style={[styles.chip, statusFilter === s && styles.chipActive]}
            >
              <Text style={[styles.chipText, statusFilter === s && styles.chipTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {loadingWaba || loadingAllWaba || isLoading ? (
        <SkeletonList count={5} height={68} />
      ) : !wabaId ? (
        <EmptyState
          title="No active WhatsApp number"
          subtitle="Connect and activate a WABA account first."
        />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load templates.'} onRetry={refetch} />
      ) : templates.length === 0 ? (
        <EmptyState
          title="No templates found"
          subtitle="Create a WhatsApp template for Meta approval."
          actionLabel="Create Template"
          onAction={() => navigation.navigate(ROUTES.M17_TEMPLATE_BUILDER, { wabaId })}
        />
      ) : (
        <FlashList
          data={templates}
          keyExtractor={item => String(item.id || item.name)}
          estimatedItemSize={72}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                navigation.navigate(ROUTES.M16_TEMPLATE_PREVIEW, { template: item, wabaId })
              }
              style={styles.row}
            >
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.sub}>
                  {item.category || 'MARKETING'} · {item.language || 'en'}
                </Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status || 'PENDING'}</Text>
              </View>
            </Pressable>
          )}
        />
      )}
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
  rowMain: { flex: 1, marginRight: spacing.md, gap: 2 },
  name: { ...typography.body, fontWeight: '700' },
  sub: { ...typography.caption },
  badge: {
    backgroundColor: colors.primaryBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
});
