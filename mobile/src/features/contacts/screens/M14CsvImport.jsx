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
import { useImportCsvContactsMutation, useListGroupsQuery } from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

const SAMPLE_CSV =
  'name,phone,tags,city\nRahul Sharma,919876543210,"vip,lead",Delhi\nPriya Patel,919811122233,customer,Mumbai';

export default function M14CsvImport() {
  const navigation = useNavigation();
  const [csvText, setCsvText] = useState('');
  const [groupId, setGroupId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: groupsData } = useListGroupsQuery();
  const [importCsv, { isLoading }] = useImportCsvContactsMutation();
  const groups = groupsData?.groups || [];

  async function handleImport() {
    const trimmed = csvText.trim();
    if (!trimmed) {
      setErrorMsg('Paste CSV content first (with header row: name,phone,tags).');
      return;
    }
    setErrorMsg('');
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: `data:text/csv;charset=utf-8,${encodeURIComponent(trimmed)}`,
        name: 'contacts.csv',
        type: 'text/csv',
      });
      if (groupId) formData.append('group_id', groupId);

      const res = await importCsv(formData).unwrap();
      Alert.alert(
        'Import Complete',
        res?.message || `Imported ${res?.imported ?? res?.count ?? ''} contacts.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      setErrorMsg(err?.data?.error || 'CSV import failed.');
    }
  }

  const footer = (
    <Pressable
      onPress={handleImport}
      disabled={isLoading}
      style={({ pressed }) => [styles.cta, isLoading && styles.disabled, pressed && styles.pressed]}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.textInverse} />
      ) : (
        <Text style={styles.ctaText}>Import Contacts</Text>
      )}
    </Pressable>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title="Import CSV" showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.headerRow}>
          <Text style={styles.label}>Target Group (optional)</Text>
          <Pressable onPress={() => setCsvText(SAMPLE_CSV)}>
            <Text style={styles.sampleLink}>Load Sample</Text>
          </Pressable>
        </View>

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

        <View style={styles.field}>
          <Text style={styles.label}>CSV Content</Text>
          <TextInput
            style={styles.textarea}
            value={csvText}
            onChangeText={setCsvText}
            placeholder="name,phone,tags&#10;Rahul Sharma,919876543210,vip"
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sampleLink: { color: colors.primaryDark, fontSize: 13, fontWeight: '700' },
  label: { ...typography.body, fontWeight: '600' },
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
  field: { gap: spacing.xs },
  textarea: {
    minHeight: 180,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    padding: spacing.md,
    fontSize: 13,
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
