import React from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { useDeleteContactMutation, useStartConversationMutation } from '../../../store/api';
import { IconBrandWhatsapp, IconPhone } from '../../../shared/ui/Icons';
import { openPhoneCall, openWhatsAppApp } from '../../../utils/linking';
import { ROUTES } from '../../../navigation/routes';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M11ContactDetail() {
  const navigation = useNavigation();
  const route = useRoute();
  const contact = route.params?.contact || {};
  const userRole = useSelector(state => state.auth.user?.role);

  const [startChat, { isLoading: opening }] = useStartConversationMutation();
  const [deleteContact] = useDeleteContactMutation();

  async function handleOpenChat() {
    try {
      const res = await startChat({
        customer_phone: contact.phone,
        customer_name: contact.name,
      }).unwrap();
      if (res?.conversation?.id) {
        navigation.navigate(ROUTES.M05_CHAT_THREAD, {
          id: res.conversation.id,
          title: contact.name || contact.phone,
          phone: contact.phone,
        });
      }
    } catch (err) {
      Alert.alert('Error', err?.data?.error || 'Could not open chat.');
    }
  }

  function handleDelete() {
    Alert.alert('Delete Contact', `Delete ${contact.name || contact.phone}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteContact(contact.id).unwrap();
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Could not delete contact.');
          }
        },
      },
    ]);
  }

  const editBtn = (
    <Pressable
      onPress={() => navigation.navigate(ROUTES.M12_CONTACT_FORM, { contact })}
      style={styles.editBtn}
    >
      <Text style={styles.editBtnText}>Edit</Text>
    </Pressable>
  );

  const footer = (
    <Pressable
      onPress={handleOpenChat}
      disabled={opening}
      style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
    >
      {opening ? (
        <ActivityIndicator color={colors.textInverse} />
      ) : (
        <Text style={styles.ctaText}>Open WhatsApp Chat</Text>
      )}
    </Pressable>
  );

  return (
    <Screen
      variant="scroll"
      header={<AppBar title="Contact" showBack showAvatar={false} rightAction={editBtn} />}
      footer={footer}
    >
      <View style={styles.card}>
        <Text style={styles.name}>{contact.name || 'Unnamed Contact'}</Text>
        <Text style={styles.phone}>{contact.phone}</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Status</Text>
          <Text style={[styles.val, contact.opted_out && styles.danger]}>
            {contact.opted_out ? 'Opted Out' : 'Active'}
          </Text>
        </View>
        {Array.isArray(contact.tags) && contact.tags.length > 0 ? (
          <View style={styles.tags}>
            {contact.tags.map(t => (
              <View key={t} style={styles.tag}>
                <Text style={styles.tagText}>{t}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.quickRow}>
        <Pressable
          onPress={() => openPhoneCall(contact.phone)}
          style={({ pressed }) => [styles.quickBtn, pressed && styles.pressed]}
        >
          <IconPhone size={18} color={colors.primaryDark} />
          <Text style={styles.quickBtnText}>Call Phone</Text>
        </Pressable>
        <Pressable
          onPress={() => openWhatsAppApp(contact.phone)}
          style={({ pressed }) => [styles.quickBtn, pressed && styles.pressed]}
        >
          <IconBrandWhatsapp size={18} color={colors.primaryDark} />
          <Text style={styles.quickBtnText}>WhatsApp App</Text>
        </Pressable>
      </View>

      {(userRole === 'owner' || userRole === 'admin') ? (
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteBtnText}>Delete Contact</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  editBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  editBtnText: { color: colors.primaryDark, fontWeight: '700', fontSize: 14 },
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  name: { ...typography.title },
  phone: { ...typography.subtitle, color: colors.textSecondary },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  label: { ...typography.caption },
  val: { fontSize: 13, fontWeight: '700', color: colors.primaryDark },
  danger: { color: colors.danger },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  tag: {
    backgroundColor: colors.bgSubtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  tagText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  quickRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  quickBtn: {
    flex: 1,
    height: 44,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  quickBtnText: { color: colors.textPrimary, fontWeight: '600', fontSize: 13 },
  deleteBtn: {
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
  cta: {
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.88 },
  ctaText: { color: colors.textInverse, fontSize: 15, fontWeight: '700' },
});
