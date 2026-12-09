import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { clearToken } from '../../../utils/storage';
import { disconnectSocket } from '../../../services/socket';
import { removeFcmTokenOnLogout } from '../../../services/notifications';
import { api, useInviteMemberMutation, useUnregisterFcmTokenMutation } from '../../../store/api';
import { clearSession } from '../slice';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

const INVITE_ROLES = ['agent', 'admin', 'viewer'];

export default function M23Account() {
  const dispatch = useDispatch();
  const { user, org } = useSelector(state => state.auth);
  const canInvite = user?.role === 'owner' || user?.role === 'admin';

  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('agent');
  const [feedback, setFeedback] = useState(null);
  const inviteEmailRef = useRef(null);
  const [inviteMember, { isLoading: inviting }] = useInviteMemberMutation();
  const [unregisterFcmToken] = useUnregisterFcmTokenMutation();

  async function handleInvite() {
    if (!inviteName.trim() || !inviteEmail.trim()) {
      setFeedback({ type: 'error', text: 'Name and email are required.' });
      return;
    }
    setFeedback(null);
    try {
      const res = await inviteMember({
        name: inviteName.trim(),
        email: inviteEmail.trim(),
        role: inviteRole,
      }).unwrap();
      setFeedback({ type: 'success', text: res?.message || 'Team member invited.' });
      setInviteName('');
      setInviteEmail('');
    } catch (err) {
      setFeedback({ type: 'error', text: err?.data?.error || 'Could not send invite.' });
    }
  }

  async function handleSignOut() {
    await removeFcmTokenOnLogout(unregisterFcmToken);
    disconnectSocket();
    await clearToken();
    dispatch(api.util.resetApiState());
    dispatch(clearSession());
  }

  const footer = (
    <Pressable
      onPress={handleSignOut}
      style={({ pressed }) => [styles.signOutBtn, pressed && styles.pressed]}
    >
      <Text style={styles.signOutText}>Sign Out</Text>
    </Pressable>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title="Account" subtitle={org?.name} showBack showAvatar={false} />}
      footer={footer}
    >
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Profile</Text>
        <Text style={styles.name}>{user?.name || '—'}</Text>
        <Text style={styles.meta}>{user?.email || '—'}</Text>
        <View style={styles.pillRow}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>{user?.role || 'member'}</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>{org?.plan || 'growth'}</Text>
          </View>
        </View>
      </View>

      {canInvite ? (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Invite Team Member</Text>
          {feedback ? (
            <View style={[styles.alert, feedback.type === 'error' ? styles.alertError : styles.alertOk]}>
              <Text style={feedback.type === 'error' ? styles.alertErrorText : styles.alertOkText}>
                {feedback.text}
              </Text>
            </View>
          ) : null}

          <TextInput
            style={styles.input}
            value={inviteName}
            onChangeText={setInviteName}
            placeholder="Full name"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            onSubmitEditing={() => inviteEmailRef.current?.focus()}
          />
          <TextInput
            ref={inviteEmailRef}
            style={styles.input}
            value={inviteEmail}
            onChangeText={setInviteEmail}
            placeholder="Email address"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            returnKeyType="done"
            onSubmitEditing={handleInvite}
          />

          <View style={styles.roleRow}>
            {INVITE_ROLES.map(r => (
              <Pressable
                key={r}
                onPress={() => setInviteRole(r)}
                style={[styles.roleChip, inviteRole === r && styles.roleChipActive]}
              >
                <Text style={[styles.roleText, inviteRole === r && styles.roleTextActive]}>
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={handleInvite}
            disabled={inviting}
            style={({ pressed }) => [styles.inviteBtn, pressed && styles.pressed]}
          >
            {inviting ? (
              <ActivityIndicator color={colors.textInverse} />
            ) : (
              <Text style={styles.inviteBtnText}>Send Invite</Text>
            )}
          </Pressable>
        </View>
      ) : null}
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
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  cardLabel: { ...typography.micro, textTransform: 'uppercase', letterSpacing: 0.6 },
  name: { ...typography.title },
  meta: { ...typography.caption },
  pillRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  pill: {
    backgroundColor: colors.primaryBg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  pillText: { color: colors.primaryDark, fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  alert: { padding: spacing.md, borderRadius: radii.md },
  alertError: { backgroundColor: colors.dangerBg },
  alertOk: { backgroundColor: colors.primaryBg },
  alertErrorText: { color: colors.danger, fontSize: 13 },
  alertOkText: { color: colors.primaryDark, fontSize: 13 },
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
  roleRow: { flexDirection: 'row', gap: spacing.sm },
  roleChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  roleChipActive: { backgroundColor: colors.primaryBg, borderColor: colors.primary },
  roleText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, textTransform: 'capitalize' },
  roleTextActive: { color: colors.primaryDark },
  inviteBtn: {
    height: 44,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  inviteBtnText: { color: colors.textInverse, fontWeight: '700', fontSize: 14 },
  signOutBtn: {
    height: 48,
    backgroundColor: colors.dangerBg,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: { color: colors.danger, fontWeight: '700', fontSize: 15 },
  pressed: { opacity: 0.85 },
});
