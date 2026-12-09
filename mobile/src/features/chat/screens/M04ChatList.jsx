import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { IconPlus, IconSearch } from '../../../shared/ui/Icons';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import EmptyState from '../../../shared/ui/EmptyState';
import { useListConversationsQuery } from '../../../store/api';
import { connectSocket } from '../../../services/socket';
import { ROUTES } from '../../../navigation/routes';
import { formatTime } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'closed', label: 'Closed' },
];

export default function M04ChatList() {
  const navigation = useNavigation();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading, isFetching, isError, error, refetch } = useListConversationsQuery({
    status,
    search: search.trim(),
  });

  useEffect(() => {
    let mounted = true;
    let socketRef = null;
    const onUpdate = () => {
      if (mounted) refetch();
    };
    connectSocket().then(socket => {
      if (!mounted || !socket) return;
      socketRef = socket;
      socket.on('new_message', onUpdate);
      socket.on('conversation_deleted', onUpdate);
    });
    return () => {
      mounted = false;
      if (socketRef) {
        socketRef.off('new_message', onUpdate);
        socketRef.off('conversation_deleted', onUpdate);
      }
    };
  }, [refetch]);

  const conversations = data?.conversations || [];

  const newChatAction = (
    <Pressable
      onPress={() => navigation.navigate(ROUTES.M06_START_CHAT)}
      style={styles.newBtn}
      hitSlop={8}
      accessibilityLabel="Start new chat"
    >
      <IconPlus size={18} color={colors.textInverse} />
    </Pressable>
  );

  return (
    <Screen
      variant="list"
      header={<AppBar title="Live Chat" rightAction={newChatAction} />}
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
        <View style={styles.filterRow}>
          {FILTERS.map(f => (
            <Pressable
              key={f.key || 'all'}
              onPress={() => setStatus(f.key)}
              style={[styles.chip, status === f.key && styles.chipActive]}
            >
              <Text style={[styles.chipText, status === f.key && styles.chipTextActive]}>
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {isLoading ? (
        <SkeletonList count={6} height={72} />
      ) : isError ? (
        <ErrorRetry
          message={error?.data?.error || 'Could not load conversations.'}
          onRetry={refetch}
        />
      ) : conversations.length === 0 ? (
        <EmptyState
          title="No conversations"
          subtitle="Start a new WhatsApp chat or wait for inbound messages."
          actionLabel="Start Chat"
          onAction={() => navigation.navigate(ROUTES.M06_START_CHAT)}
        />
      ) : (
        <FlashList
          data={conversations}
          keyExtractor={item => String(item.id)}
          estimatedItemSize={76}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                navigation.navigate(ROUTES.M05_CHAT_THREAD, {
                  id: item.id,
                  title: item.customer_name || item.customer_phone,
                  phone: item.customer_phone,
                })
              }
              style={styles.row}
            >
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.customer_name || item.customer_phone}
                </Text>
                <Text style={styles.preview} numberOfLines={1}>
                  {item.last_message || '—'}
                </Text>
              </View>
              <View style={styles.rowMeta}>
                <Text style={styles.time}>{formatTime(item.last_message_at || item.updated_at)}</Text>
                {item.unread_count > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.unread_count}</Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  newBtn: {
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
  filterRow: { flexDirection: 'row', gap: spacing.sm },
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
  preview: { ...typography.caption },
  rowMeta: { alignItems: 'flex-end', gap: 4 },
  time: { ...typography.micro },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.textInverse, fontSize: 11, fontWeight: '700' },
});
