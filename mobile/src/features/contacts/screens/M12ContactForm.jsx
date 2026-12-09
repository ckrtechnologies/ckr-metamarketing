import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import {
  useCreateContactMutation,
  useListGroupsQuery,
  useUpdateContactMutation,
} from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M12ContactForm() {
  const navigation = useNavigation();
  const route = useRoute();
  const existing = route.params?.contact || null;
  const isEdit = Boolean(existing?.id);

  const [name, setName] = useState(existing?.name || '');
  const [phone, setPhone] = useState(existing?.phone || '');
  const [groupId, setGroupId] = useState(existing?.group_id || '');
  const [tags, setTags] = useState(
    Array.isArray(existing?.tags) ? existing.tags.join(', ') : '',
  );
  const [optedOut, setOptedOut] = useState(Boolean(existing?.opted_out));
  const [errorMsg, setErrorMsg] = useState('');
  const phoneRef = useRef(null);
  const tagsRef = useRef(null);

  const { data: groupsData } = useListGroupsQuery();
  const [createContact, { isLoading: creating }] = useCreateContactMutation();
  const [updateContact, { isLoading: updating }] = useUpdateContactMutation();
  const saving = creating || updating;

  const groups = groupsData?.groups || [];

  async function handleSave() {
    if (!phone.trim()) {
      setErrorMsg('Phone number is required.');
      return;
    }
    setErrorMsg('');
    const payload = {
      name: name.trim() || undefined,
      phone: phone.trim(),
      group_id: groupId || null,
      tags,
      ...(isEdit ? { opted_out: optedOut } : {}),
    };
    try {
      if (isEdit) {
        await updateContact({ id: existing.id, ...payload }).unwrap();
      } else {
        await createContact(payload).unwrap();
      }
      navigation.goBack();
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Could not save contact.');
    }
  }

  const footer = (
    <Pressable
      onPress={handleSave}
      disabled={saving}
      style={({ pressed }) => [styles.cta, saving && styles.disabled, pressed && styles.pressed]}
    >
      {saving ? (
        <ActivityIndicator color={colors.textInverse} />
      ) : (
        <Text style={styles.ctaText}>{isEdit ? 'Update Contact' : 'Save Contact'}</Text>
      )}
    </Pressable>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title={isEdit ? 'Edit Contact' : 'New Contact'} showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Full name"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            ref={phoneRef}
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="+919876543210"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            returnKeyType="next"
            onSubmitEditing={() => tagsRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Group</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Pressable
              onPress={() => setGroupId('')}
              style={[styles.chip, !groupId && styles.chipActive]}
            >
              <Text style={[styles.chipText, !groupId && styles.chipTextActive]}>None</Text>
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
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Tags (comma-separated)</Text>
          <TextInput
            ref={tagsRef}
            style={styles.input}
            value={tags}
            onChangeText={setTags}
            placeholder="vip, lead"
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />
        </View>

        {isEdit ? (
          <View style={styles.switchRow}>
            <Text style={styles.label}>Opted Out</Text>
            <Switch value={optedOut} onValueChange={setOptedOut} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  errorBox: {
    backgroundColor: colors.dangerBg,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  errorText: { color: colors.danger, fontSize: 13 },
  form: { gap: spacing.lg },
  field: { gap: spacing.xs },
  label: { ...typography.body, fontWeight: '600' },
  input: {
    height: 48,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  chips: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  chipActive: { backgroundColor: colors.primaryBg, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  chipTextActive: { color: colors.primaryDark },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  cta: {
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.7 },
  pressed: { opacity: 0.88 },
  ctaText: { color: colors.textInverse, fontSize: 15, fontWeight: '700' },
});
