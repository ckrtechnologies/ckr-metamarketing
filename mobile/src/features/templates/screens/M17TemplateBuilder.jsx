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
import { useNavigation, useRoute } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { useCreateTemplateMutation, useGetActiveWabaQuery, useListWabaAccountsQuery } from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

const CATEGORIES = ['MARKETING', 'UTILITY', 'AUTHENTICATION'];
const LANGUAGES = ['en', 'en_US', 'hi'];

export default function M17TemplateBuilder() {
  const navigation = useNavigation();
  const route = useRoute();
  const { data: activeWaba } = useGetActiveWabaQuery();
  const { data: allWaba } = useListWabaAccountsQuery();
  const wabaId = route.params?.wabaId || activeWaba?.account?.id || allWaba?.accounts?.[0]?.id;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('MARKETING');
  const [language, setLanguage] = useState('en');
  const [headerText, setHeaderText] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const headerRef = useRef(null);
  const bodyRef = useRef(null);

  const [createTemplate, { isLoading }] = useCreateTemplateMutation();

  async function handleSubmit() {
    if (!wabaId) {
      setErrorMsg('No WhatsApp Business account connected. Connect a WA Number first.');
      return;
    }
    if (!name.trim() || !bodyText.trim()) {
      setErrorMsg('Template name and body text are required.');
      return;
    }
    setErrorMsg('');
    const components = [];
    if (headerText.trim()) {
      components.push({ type: 'HEADER', format: 'TEXT', text: headerText.trim() });
    }
    components.push({ type: 'BODY', text: bodyText.trim() });
    if (footerText.trim()) {
      components.push({ type: 'FOOTER', text: footerText.trim() });
    }

    try {
      const res = await createTemplate({
        wabaId,
        name: name.trim(),
        category,
        language,
        components,
      }).unwrap();
      Alert.alert('Submitted', res?.message || 'Template submitted to Meta.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Could not submit template.');
    }
  }

  const footer = (
    <Pressable
      onPress={handleSubmit}
      disabled={isLoading}
      style={({ pressed }) => [styles.cta, isLoading && styles.disabled, pressed && styles.pressed]}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.textInverse} />
      ) : (
        <Text style={styles.ctaText}>Submit to Meta</Text>
      )}
    </Pressable>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title="New Template" showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Template Name (lowercase_underscore)</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="promo_offer_2026"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            returnKeyType="next"
            onSubmitEditing={() => headerRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.chips}>
            {CATEGORIES.map(c => (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[styles.chip, category === c && styles.chipActive]}
              >
                <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Language</Text>
          <View style={styles.chips}>
            {LANGUAGES.map(l => (
              <Pressable
                key={l}
                onPress={() => setLanguage(l)}
                style={[styles.chip, language === l && styles.chipActive]}
              >
                <Text style={[styles.chipText, language === l && styles.chipTextActive]}>{l}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Header Text (optional)</Text>
          <TextInput
            ref={headerRef}
            style={styles.input}
            value={headerText}
            onChangeText={setHeaderText}
            placeholder="Special Offer"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            onSubmitEditing={() => bodyRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Body Text</Text>
          <TextInput
            ref={bodyRef}
            style={styles.textarea}
            value={bodyText}
            onChangeText={setBodyText}
            placeholder="Hello {{1}}, check out our latest update!"
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Footer Text (optional)</Text>
          <TextInput
            style={styles.input}
            value={footerText}
            onChangeText={setFooterText}
            placeholder="CKR Technologies"
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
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
  textarea: {
    minHeight: 110,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  chipActive: { backgroundColor: colors.primaryBg, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  chipTextActive: { color: colors.primaryDark },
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
