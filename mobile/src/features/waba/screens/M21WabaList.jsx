import React, { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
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
  useActivateWabaMutation,
  useDeleteWabaMutation,
  useListWabaAccountsQuery,
} from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M21WabaList() {
  const navigation = useNavigation();
  const sheetRef = useRef(null);
  const userRole = useSelector(state => state.auth.user?.role);
  const canManage = userRole === 'owner' || userRole === 'admin';
  const [selected, setSelected] = useState(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useListWabaAccountsQuery();
  const [activateWaba] = useActivateWabaMutation();
  const [deleteWaba] = useDeleteWabaMutation();

  const accounts = data?.accounts || [];

  function openActions(acc) {
    if (!canManage) return;
    setSelected(acc);
    sheetRef.current?.present();
  }

  async function handleActivate() {
    const acc = selected;
    sheetRef.current?.dismiss();
    if (!acc) return;
    try {
      await activateWaba(acc.id).unwrap();
    } catch (err) {
      Alert.alert('Error', err?.data?.error || 'Could not activate WABA.');
    }
  }

  function handleDelete() {
    const acc = selected;
    sheetRef.current?.dismiss();
    if (!acc) return;
    Alert.alert('Remove WABA', `Remove "${acc.display_name || acc.display_number}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteWaba(acc.id).unwrap();
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Could not remove WABA.');
          }
        },
      },
    ]);
  }

  const addBtn = canManage ? (
    <Pressable
      onPress={() => navigation.navigate(ROUTES.M22_WABA_CONNECT)}
      style={styles.addBtn}
      hitSlop={8}
      accessibilityLabel="Connect WhatsApp number"
    >
      <IconPlus size={18} color={colors.textInverse} />
    </Pressable>
  ) : null;

  return (
    <Screen
      variant="list"
      header={<AppBar title="WA Numbers" showBack showAvatar={false} rightAction={addBtn} />}
    >
      {isLoading ? (
        <SkeletonList count={3} height={74} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load WABA accounts.'} onRetry={refetch} />
      ) : accounts.length === 0 ? (
        <EmptyState
          title="No WhatsApp numbers connected"
          subtitle="Connect your Meta WABA credentials to send campaigns."
          actionLabel={canManage ? 'Connect Number' : undefined}
          onAction={canManage ? () => navigation.navigate(ROUTES.M22_WABA_CONNECT) : undefined}
        />
      ) : (
        <FlashList
          data={accounts}
          keyExtractor={item => String(item.id)}
          estimatedItemSize={74}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          renderItem={({ item }) => (
            <Pressable onPress={() => openActions(item)} style={styles.row}>
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.display_name || 'WhatsApp Business'}
                </Text>
                <Text style={styles.sub}>{item.display_number || item.phone_number_id}</Text>
              </View>
              {item.is_active ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Active</Text>
                </View>
              ) : null}
            </Pressable>
          )}
        />
      )}

      <Sheet sheetRef={sheetRef} snapPoints={['32%']}>
        <Text style={styles.sheetTitle}>
          {selected?.display_name || selected?.display_number || 'WABA'}
        </Text>
        {!selected?.is_active ? (
          <Pressable onPress={handleActivate} style={styles.sheetAction}>
            <Text style={styles.sheetActionText}>Set as Active Number</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => {
            const acc = selected;
            sheetRef.current?.dismiss();
            navigation.navigate(ROUTES.M22_WABA_CONNECT, { account: acc });
          }}
          style={styles.sheetAction}
        >
          <Text style={styles.sheetActionText}>Edit Credentials</Text>
        </Pressable>
        <Pressable onPress={handleDelete} style={styles.sheetAction}>
          <Text style={[styles.sheetActionText, styles.dangerText]}>Remove Number</Text>
        </Pressable>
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
  sheetTitle: { ...typography.subtitle, marginBottom: spacing.md },
  sheetAction: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  sheetActionText: { ...typography.body, fontWeight: '600' },
  dangerText: { color: colors.danger },
});
