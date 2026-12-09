import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import {
  useCreateCampaignMutation,
  useGetActiveWabaQuery,
  useLaunchCampaignMutation,
  useListGroupsQuery,
  useListTemplatesQuery,
  useListWabaAccountsQuery,
} from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M08CampaignBuilder() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [templateLang, setTemplateLang] = useState('en');
  const [groupId, setGroupId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: wabaData } = useGetActiveWabaQuery();
  const { data: allWabaData } = useListWabaAccountsQuery();
  const wabaId = wabaData?.account?.id || allWabaData?.accounts?.[0]?.id;

  const { data: tplData, isLoading: loadingTpl } = useListTemplatesQuery(wabaId, { skip: !wabaId });
  const { data: grpData } = useListGroupsQuery();
  const [createCampaign, { isLoading: creating }] = useCreateCampaignMutation();
  const [launchCampaign, { isLoading: launching }] = useLaunchCampaignMutation();
  const busy = creating || launching;

  const templates = (tplData?.templates || []).filter(
    t => (t.status || '').toUpperCase() === 'APPROVED',
  );
  const groups = grpData?.groups || [];

  async function handleSubmit(launchNow) {
    if (!name.trim() || !wabaId || !templateName || !groupId) {
      setErrorMsg('Campaign name, active WABA, approved template, and target group are required.');
      return;
    }
    setErrorMsg('');
    try {
      const res = await createCampaign({
        name: name.trim(),
        waba_id: wabaId,
        template_name: templateName,
        template_lang: templateLang,
        group_id: groupId,
      }).unwrap();

      const createdId = res?.campaign?.id;
      if (launchNow && createdId) {
        await launchCampaign(createdId).unwrap();
      }
      Alert.alert(
        launchNow ? 'Campaign Launched' : 'Draft Saved',
        `Recipients attached: ${res?.recipientsAdded ?? 0}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Could not create campaign.');
    }
  }

  const footer = (
    <View style={styles.footerRow}>
      <Pressable
        onPress={() => handleSubmit(false)}
        disabled={busy}
        style={[styles.secondaryBtn, busy && styles.disabled]}
      >
        <Text style={styles.secondaryBtnText}>Save Draft</Text>
      </Pressable>
      <Pressable
        onPress={() => handleSubmit(true)}
        disabled={busy}
        style={[styles.cta, busy && styles.disabled]}
      >
        {busy ? (
          <ActivityIndicator color={colors.textInverse} />
        ) : (
          <Text style={styles.ctaText}>Launch Now</Text>
        )}
      </Pressable>
    </View>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title="New Campaign" showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Campaign Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="May Product Launch"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Approved Template</Text>
          {loadingTpl ? (
            <Text style={styles.hint}>Loading templates...</Text>
          ) : templates.length === 0 ? (
            <Text style={styles.hint}>
              {wabaId ? 'No approved templates found on this WABA.' : 'No WABA account connected.'}
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {templates.map(t => (
                <Pressable
                  key={t.id || t.name}
                  onPress={() => {
                    setTemplateName(t.name);
                    setTemplateLang(t.language || 'en');
                  }}
                  style={[styles.chip, templateName === t.name && styles.chipActive]}
                >
                  <Text style={[styles.chipText, templateName === t.name && styles.chipTextActive]}>
                    {t.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Target Group</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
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
  hint: { ...typography.caption },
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
  footerRow: { flexDirection: 'row', gap: spacing.md },
  secondaryBtn: {
    flex: 1,
    height: 48,
    backgroundColor: colors.bgSubtle,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  cta: {
    flex: 1,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.7 },
  ctaText: { color: colors.textInverse, fontWeight: '700', fontSize: 14 },
});
