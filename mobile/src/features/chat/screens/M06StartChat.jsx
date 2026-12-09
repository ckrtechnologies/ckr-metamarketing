import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { useStartConversationMutation } from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M06StartChat() {
  const navigation = useNavigation();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const nameRef = useRef(null);
  const [startConversation, { isLoading }] = useStartConversationMutation();

  async function handleStart() {
    if (!phone.trim()) {
      setErrorMsg('Customer phone number is required.');
      return;
    }
    setErrorMsg('');
    try {
      const res = await startConversation({
        customer_phone: phone.trim(),
        customer_name: name.trim() || undefined,
      }).unwrap();
      const conv = res?.conversation;
      if (conv?.id) {
        navigation.replace(ROUTES.M05_CHAT_THREAD, {
          id: conv.id,
          title: conv.customer_name || conv.customer_phone,
          phone: conv.customer_phone,
        });
      } else {
        navigation.goBack();
      }
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Could not start conversation.');
    }
  }

  const footer = (
    <Pressable
      onPress={handleStart}
      disabled={isLoading}
      style={({ pressed }) => [styles.cta, isLoading && styles.disabled, pressed && styles.pressed]}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.textInverse} />
      ) : (
        <Text style={styles.ctaText}>Open Chat</Text>
      )}
    </Pressable>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title="New Chat" showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Phone Number (with country code)</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="+919876543210"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            returnKeyType="next"
            onSubmitEditing={() => nameRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Customer Name (optional)</Text>
          <TextInput
            ref={nameRef}
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Rahul Sharma"
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            onSubmitEditing={handleStart}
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
