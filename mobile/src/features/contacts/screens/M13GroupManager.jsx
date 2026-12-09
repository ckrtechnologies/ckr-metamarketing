import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import EmptyState from '../../../shared/ui/EmptyState';
import {
  useCreateGroupMutation,
  useDeleteGroupMutation,
  useListGroupsQuery,
} from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M13GroupManager() {
  const [name, setName] = useState('');
  const [vertical, setVertical] = useState('');
  const verticalRef = useRef(null);
  const { data, isLoading, isFetching, isError, error, refetch } = useListGroupsQuery();
  const [createGroup, { isLoading: creating }] = useCreateGroupMutation();
  const [deleteGroup] = useDeleteGroupMutation();

  const groups = data?.groups || [];

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Validation', 'Group name is required.');
      return;
    }
    try {
      await createGroup({ name: name.trim(), vertical: vertical.trim() || undefined }).unwrap();
      setName('');
      setVertical('');
    } catch (err) {
      Alert.alert('Error', err?.data?.error || 'Could not create group.');
    }
  }

  function handleDelete(group) {
    Alert.alert('Delete Group', `Delete "${group.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteGroup(group.id).unwrap();
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Could not delete group.');
          }
        },
      },
    ]);
  }

  return (
    <Screen
      variant="form"
      header={<AppBar title="Contact Groups" showBack showAvatar={false} />}
      refreshing={isFetching && !isLoading}
      onRefresh={refetch}
    >
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Create Group</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Group name (e.g. Website Leads)"
          placeholderTextColor={colors.textMuted}
          returnKeyType="next"
          onSubmitEditing={() => verticalRef.current?.focus()}
        />
        <TextInput
          ref={verticalRef}
          style={styles.input}
          value={vertical}
          onChangeText={setVertical}
          placeholder="Vertical / Description (optional)"
          placeholderTextColor={colors.textMuted}
          returnKeyType="done"
          onSubmitEditing={handleCreate}
        />
        <Pressable onPress={handleCreate} disabled={creating} style={styles.btn}>
          {creating ? (
            <ActivityIndicator color={colors.textInverse} />
          ) : (
            <Text style={styles.btnText}>Create Group</Text>
          )}
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Existing Groups</Text>
      {isLoading ? (
        <SkeletonList count={4} height={58} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load groups.'} onRetry={refetch} />
      ) : groups.length === 0 ? (
        <EmptyState title="No groups yet" subtitle="Create your first group above." />
      ) : (
        <View style={styles.list}>
          {groups.map(g => (
            <View key={g.id} style={styles.row}>
              <View style={styles.rowMain}>
                <Text style={styles.rowTitle}>{g.name}</Text>
                {g.vertical ? <Text style={styles.rowSub}>{g.vertical}</Text> : null}
              </View>
              <Pressable onPress={() => handleDelete(g)} hitSlop={8}>
                <Text style={styles.delText}>Delete</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  sectionTitle: { ...typography.subtitle, marginBottom: spacing.sm },
  input: {
    height: 44,
    backgroundColor: colors.bgScreen,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
  },
  btn: {
    height: 44,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  btnText: { color: colors.textInverse, fontWeight: '700', fontSize: 14 },
  list: { gap: spacing.sm },
  row: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowMain: { flex: 1, marginRight: spacing.md },
  rowTitle: { ...typography.body, fontWeight: '700' },
  rowSub: { ...typography.caption },
  delText: { color: colors.danger, fontSize: 13, fontWeight: '600' },
});
