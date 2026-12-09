import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Screen from '../../../shared/layout/Screen';
import { useLoginMutation } from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M01Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const passwordRef = useRef(null);
  const [login, { isLoading }] = useLoginMutation();

  async function handleSignIn() {
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setErrorMsg('');
    try {
      await login({ email: email.trim(), password }).unwrap();
    } catch (err) {
      setErrorMsg(
        err?.data?.error ||
          err?.error ||
          `Unable to sign in (${err?.status || 'network error'}).`,
      );
    }
  }

  const footer = (
    <Pressable
      onPress={handleSignIn}
      disabled={isLoading}
      style={({ pressed }) => [
        styles.cta,
        isLoading && styles.ctaDisabled,
        pressed && !isLoading && styles.ctaPressed,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.textInverse} />
      ) : (
        <Text style={styles.ctaText}>Sign In</Text>
      )}
    </Pressable>
  );

  return (
    <Screen variant="form" footer={footer}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.dot} />
          <Text style={styles.brand}>CKR Meta Marketing</Text>
        </View>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to manage your WhatsApp campaigns.</Text>
      </View>

      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="admin@ckrtechnologies.in"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            ref={passwordRef}
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: spacing.xxl, marginBottom: spacing.xl, gap: spacing.xs },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  dot: { width: 12, height: 12, borderRadius: radii.pill, backgroundColor: colors.primary },
  brand: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  title: { ...typography.title, fontSize: 24 },
  subtitle: { ...typography.caption },
  errorBox: {
    backgroundColor: colors.dangerBg,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  errorText: { color: colors.danger, fontSize: 13, fontWeight: '500' },
  form: { gap: spacing.lg },
  field: { gap: spacing.xs },
  label: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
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
  ctaDisabled: { opacity: 0.7 },
  ctaPressed: { opacity: 0.9 },
  ctaText: { color: colors.textInverse, fontSize: 15, fontWeight: '700' },
});
