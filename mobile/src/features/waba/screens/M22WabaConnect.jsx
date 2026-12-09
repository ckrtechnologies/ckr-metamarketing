import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { useConnectWabaMutation, useUpdateWabaMutation } from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M22WabaConnect() {
  const navigation = useNavigation();
  const route = useRoute();
  const existing = route.params?.account || null;
  const isEdit = Boolean(existing?.id);

  const [displayName, setDisplayName] = useState(existing?.display_name || '');
  const [displayNumber, setDisplayNumber] = useState(existing?.display_number || '');
  const [wabaId, setWabaId] = useState(existing?.waba_id || '');
  const [phoneNumberId, setPhoneNumberId] = useState(existing?.phone_number_id || '');
  const [accessToken, setAccessToken] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const numRef = useRef(null);
  const wabaRef = useRef(null);
  const phoneIdRef = useRef(null);
  const tokenRef = useRef(null);

  const [connectWaba, { isLoading: connecting }] = useConnectWabaMutation();
  const [updateWaba, { isLoading: updating }] = useUpdateWabaMutation();
  const saving = connecting || updating;

  async function handleSave() {
    if (!wabaId.trim() || !phoneNumberId.trim() || (!isEdit && !accessToken.trim())) {
      setErrorMsg('WABA ID, Phone Number ID, and Access Token are required.');
      return;
    }
    setErrorMsg('');
    try {
      if (isEdit) {
        await updateWaba({
          id: existing.id,
          display_name: displayName.trim() || undefined,
          display_number: displayNumber.trim() || undefined,
          waba_id: wabaId.trim(),
          phone_number_id: phoneNumberId.trim(),
          ...(accessToken.trim() ? { access_token: accessToken.trim() } : {}),
        }).unwrap();
      } else {
        await connectWaba({
          display_name: displayName.trim() || 'CKR Technologies',
          display_number: displayNumber.trim() || undefined,
          waba_id: wabaId.trim(),
          phone_number_id: phoneNumberId.trim(),
          access_token: accessToken.trim(),
        }).unwrap();
      }
      navigation.goBack();
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Could not save WABA credentials.');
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
        <Text style={styles.ctaText}>{isEdit ? 'Update WABA' : 'Verify & Connect'}</Text>
      )}
    </Pressable>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title={isEdit ? 'Edit WABA' : 'Connect WABA'} showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="CKR Technologies"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            onSubmitEditing={() => numRef.current?.focus()}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Display Number</Text>
          <TextInput
            ref={numRef}
            style={styles.input}
            value={displayNumber}
            onChangeText={setDisplayNumber}
            placeholder="+919876543210"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            returnKeyType="next"
            onSubmitEditing={() => wabaRef.current?.focus()}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>WABA ID</Text>
          <TextInput
            ref={wabaRef}
            style={styles.input}
            value={wabaId}
            onChangeText={setWabaId}
            placeholder="Meta WhatsApp Business Account ID"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            onSubmitEditing={() => phoneIdRef.current?.focus()}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Phone Number ID</Text>
          <TextInput
            ref={phoneIdRef}
            style={styles.input}
            value={phoneNumberId}
            onChangeText={setPhoneNumberId}
            placeholder="Meta Phone Number ID"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            onSubmitEditing={() => tokenRef.current?.focus()}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>
            {isEdit ? 'New Access Token (optional)' : 'Permanent Access Token'}
          </Text>
          <TextInput
            ref={tokenRef}
            style={styles.input}
            value={accessToken}
            onChangeText={setAccessToken}
            placeholder="EAAG..."
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            autoCapitalize="none"
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />
        </View>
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
  form: { gap: spacing.md },
  field: { gap: spacing.xs },
  label: { ...typography.body, fontWeight: '600' },
  input: {
    height: 46,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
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
