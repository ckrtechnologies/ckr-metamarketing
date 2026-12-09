import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { IconDotsVertical, IconPhone, IconSend } from '../../../shared/ui/Icons';
import { openPhoneCall, openWhatsAppApp } from '../../../utils/linking';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import Sheet from '../../../shared/ui/Sheet';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import {
  useCloseConversationMutation,
  useDeleteConversationMutation,
  useGetConversationQuery,
  useSendReplyMutation,
} from '../../../store/api';
import { connectSocket } from '../../../services/socket';
import MessageBubble from '../components/MessageBubble';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M05ChatThread() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id, title, phone } = route.params || {};
  const userRole = useSelector(state => state.auth.user?.role);
  const sheetRef = useRef(null);

  const [text, setText] = useState('');
  const { data, isLoading, isFetching, isError, error, refetch } = useGetConversationQuery(id);
  const [sendReply, { isLoading: sending }] = useSendReplyMutation();
  const [closeConv] = useCloseConversationMutation();
  const [deleteConv] = useDeleteConversationMutation();

  useEffect(() => {
    let mounted = true;
    let socketRef = null;
    const onMsg = payload => {
      if (mounted && String(payload?.conversation_id) === String(id)) {
        refetch();
      }
    };
    const onRefresh = () => {
      if (mounted) refetch();
    };
    connectSocket().then(socket => {
      if (!mounted || !socket) return;
      socketRef = socket;
      socket.on('new_message', onMsg);
      socket.on('message_status', onRefresh);
      socket.on('message_deleted', onRefresh);
    });
    return () => {
      mounted = false;
      if (socketRef) {
        socketRef.off('new_message', onMsg);
        socketRef.off('message_status', onRefresh);
        socketRef.off('message_deleted', onRefresh);
      }
    };
  }, [id, refetch]);

  const conv = data?.conversation;
  const messages = [...(data?.messages || [])].reverse();
  const windowExpired = conv?.window_expires ? new Date() > new Date(conv.window_expires) : false;

  async function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setText('');
    try {
      await sendReply({ id, text: trimmed }).unwrap();
    } catch (err) {
      setText(trimmed);
      Alert.alert('Send Failed', err?.data?.error || 'Could not send message.');
    }
  }

  async function handleClose() {
    sheetRef.current?.dismiss();
    try {
      await closeConv(id).unwrap();
    } catch (err) {
      Alert.alert('Error', err?.data?.error || 'Failed to close conversation.');
    }
  }

  function handleDelete() {
    sheetRef.current?.dismiss();
    Alert.alert('Delete Conversation', 'This will remove all messages in this thread.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteConv(id).unwrap();
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Failed to delete conversation.');
          }
        },
      },
    ]);
  }

  const composer = windowExpired ? (
    <View style={styles.expiredBar}>
      <Text style={styles.expiredText}>
        24h service window expired. Send an approved template from Campaigns or Templates.
      </Text>
    </View>
  ) : (
    <View style={styles.composerRow}>
      <TextInput
        style={styles.composerInput}
        value={text}
        onChangeText={setText}
        placeholder="Type a message..."
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={2000}
      />
      <Pressable
        onPress={handleSend}
        disabled={!text.trim() || sending}
        style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
      >
        {sending ? (
          <ActivityIndicator size="small" color={colors.textInverse} />
        ) : (
          <IconSend size={18} color={colors.textInverse} />
        )}
      </Pressable>
    </View>
  );

  const customerPhone = conv?.customer_phone || phone;

  const overflowBtn = (
    <View style={styles.headerActions}>
      <Pressable
        onPress={() => openPhoneCall(customerPhone)}
        hitSlop={8}
        style={styles.iconBtn}
        accessibilityLabel="Call customer"
      >
        <IconPhone size={20} color={colors.primaryDark} />
      </Pressable>
      <Pressable onPress={() => sheetRef.current?.present()} hitSlop={8} style={styles.iconBtn}>
        <IconDotsVertical size={20} color={colors.textPrimary} />
      </Pressable>
    </View>
  );

  return (
    <Screen
      variant="chat"
      header={
        <AppBar
          title={conv?.customer_name || title || 'Chat'}
          subtitle={conv?.customer_phone || phone}
          showBack
          showAvatar={false}
          rightAction={overflowBtn}
        />
      }
      footer={composer}
    >
      {isLoading ? (
        <SkeletonList count={6} height={54} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load thread.'} onRetry={refetch} />
      ) : (
        <FlashList
          data={messages}
          inverted
          keyExtractor={item => String(item.id)}
          estimatedItemSize={64}
          contentContainerStyle={styles.listContent}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          renderItem={({ item }) => <MessageBubble item={item} />}
        />
      )}

      <Sheet sheetRef={sheetRef} snapPoints={['40%']}>
        <Text style={styles.sheetTitle}>Conversation Actions</Text>
        <Pressable
          onPress={() => {
            sheetRef.current?.dismiss();
            openPhoneCall(customerPhone);
          }}
          style={styles.sheetAction}
        >
          <Text style={styles.sheetActionText}>Call via Phone</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            sheetRef.current?.dismiss();
            openWhatsAppApp(customerPhone);
          }}
          style={styles.sheetAction}
        >
          <Text style={styles.sheetActionText}>Open in WhatsApp App</Text>
        </Pressable>
        <Pressable onPress={handleClose} style={styles.sheetAction}>
          <Text style={styles.sheetActionText}>Close Conversation</Text>
        </Pressable>
        {(userRole === 'owner' || userRole === 'admin') ? (
          <Pressable onPress={handleDelete} style={styles.sheetAction}>
            <Text style={[styles.sheetActionText, styles.dangerText]}>Delete Conversation</Text>
          </Pressable>
        ) : null}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  composerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  composerInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    backgroundColor: colors.bgSubtle,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 15,
    color: colors.textPrimary,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.5 },
  expiredBar: {
    backgroundColor: colors.warningBg,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  expiredText: { color: colors.warning, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  sheetTitle: { ...typography.subtitle, marginBottom: spacing.md },
  sheetAction: { paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderDefault },
  sheetActionText: { ...typography.body, fontWeight: '600' },
  dangerText: { color: colors.danger },
});
