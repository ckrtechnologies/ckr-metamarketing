import React, { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { IconDotsVertical, IconPlus, IconSearch } from '../../../shared/ui/Icons';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import Sheet from '../../../shared/ui/Sheet';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import EmptyState from '../../../shared/ui/EmptyState';
import {
  useBulkDeleteContactsMutation,
  useListContactsQuery,
  useListGroupsQuery,
} from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import ContactRow from '../components/ContactRow';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M10ContactList() {
  const navigation = useNavigation();
  const sheetRef = useRef(null);
  const [search, setSearch] = useState('');
  const [groupId, setGroupId] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const { data: groupsData } = useListGroupsQuery();
  const { data, isLoading, isFetching, isError, error, refetch } = useListContactsQuery({
    group_id: groupId,
    search: search.trim(),
  });
  const [bulkDelete] = useBulkDeleteContactsMutation();

  const groups = groupsData?.groups || [];
  const contacts = data?.contacts || [];
  const selecting = selectedIds.length > 0;

  function toggleSelect(id) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  }

  function handleBulkDelete() {
    Alert.alert('Delete Selected', `Delete ${selectedIds.length} contact(s)?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await bulkDelete(selectedIds).unwrap();
            setSelectedIds([]);
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Bulk delete failed.');
          }
        },
      },
    ]);
  }

  const rightActions = (
    <View style={styles.actionsRow}>
      <Pressable
        onPress={() => sheetRef.current?.present()}
        style={styles.iconBtn}
        hitSlop={8}
        accessibilityLabel="Contacts options"
      >
        <IconDotsVertical size={20} color={colors.textPrimary} />
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate(ROUTES.M12_CONTACT_FORM)}
        style={styles.addBtn}
        hitSlop={8}
        accessibilityLabel="Add contact"
      >
        <IconPlus size={18} color={colors.textInverse} />
      </Pressable>
    </View>
  );

  return (
    <Screen
      variant="list"
      header={<AppBar title="Contacts" rightAction={rightActions} />}
    >
      <View style={styles.controls}>
        <View style={styles.searchBox}>
          <IconSearch size={16} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search name or phone..."
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Pressable
            onPress={() => setGroupId('')}
            style={[styles.chip, !groupId && styles.chipActive]}
          >
            <Text style={[styles.chipText, !groupId && styles.chipTextActive]}>All</Text>
          </Pressable>
          {groups.map(g => (
            <Pressable
              key={g.id}
              onPress={() => setGroupId(g.id)}
              style={[styles.chip, groupId === g.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, groupId === g.id && styles.chipTextActive]}>
                {g.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {selecting ? (
          <View style={styles.bulkBar}>
            <Text style={styles.bulkText}>{selectedIds.length} selected</Text>
            <View style={styles.bulkBtns}>
              <Pressable onPress={() => setSelectedIds([])}>
                <Text style={styles.bulkClear}>Clear</Text>
              </Pressable>
              <Pressable onPress={handleBulkDelete}>
                <Text style={styles.bulkDelete}>Delete</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>

      {isLoading ? (
        <SkeletonList count={6} height={68} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load contacts.'} onRetry={refetch} />
      ) : contacts.length === 0 ? (
        <EmptyState
          title="No contacts found"
          subtitle="Add a contact or import a CSV list."
          actionLabel="Add Contact"
          onAction={() => navigation.navigate(ROUTES.M12_CONTACT_FORM)}
        />
      ) : (
        <FlashList
          data={contacts}
          keyExtractor={item => String(item.id)}
          estimatedItemSize={70}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <ContactRow
              item={item}
              isSelected={selectedIds.includes(item.id)}
              onPress={() =>
                selecting
                  ? toggleSelect(item.id)
                  : navigation.navigate(ROUTES.M11_CONTACT_DETAIL, { contact: item })
              }
              onLongPress={() => toggleSelect(item.id)}
            />
          )}
        />
      )}

      <Sheet sheetRef={sheetRef} snapPoints={['28%']}>
        <Text style={styles.sheetTitle}>Contacts Tools</Text>
        <Pressable
          onPress={() => {
            sheetRef.current?.dismiss();
            navigation.navigate(ROUTES.M13_GROUP_MANAGER);
          }}
          style={styles.sheetAction}
        >
          <Text style={styles.sheetActionText}>Manage Groups</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            sheetRef.current?.dismiss();
            navigation.navigate(ROUTES.M14_CSV_IMPORT);
          }}
          style={styles.sheetAction}
        >
          <Text style={styles.sheetActionText}>Import CSV</Text>
        </Pressable>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  iconBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
    gap: spacing.sm,
  },
  searchBox: {
    height: 40,
    backgroundColor: colors.bgSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.textPrimary, paddingVertical: 0 },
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
  bulkBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primaryBg,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  bulkText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  bulkBtns: { flexDirection: 'row', gap: spacing.lg },
  bulkClear: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  bulkDelete: { fontSize: 12, fontWeight: '700', color: colors.danger },
  sheetTitle: { ...typography.subtitle, marginBottom: spacing.md },
  sheetAction: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  sheetActionText: { ...typography.body, fontWeight: '600' },
});
