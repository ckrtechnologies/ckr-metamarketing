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
import { useNavigation } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { useUploadMediaMutation } from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M19DocumentUpload() {
  const navigation = useNavigation();
  const [fileUri, setFileUri] = useState('');
  const [fileName, setFileName] = useState('brochure.pdf');
  const [mimeType, setMimeType] = useState('application/pdf');
  const [errorMsg, setErrorMsg] = useState('');
  const mimeRef = useRef(null);
  const uriRef = useRef(null);

  const [uploadMedia, { isLoading }] = useUploadMediaMutation();

  async function handleUpload() {
    if (!fileUri.trim() || !fileName.trim()) {
      setErrorMsg('File URI and filename are required.');
      return;
    }
    setErrorMsg('');
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: fileUri.trim(),
        name: fileName.trim(),
        type: mimeType.trim() || 'application/octet-stream',
      });
      await uploadMedia(formData).unwrap();
      Alert.alert('Uploaded', 'Document uploaded to CDN.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Could not upload document.');
    }
  }

  const footer = (
    <Pressable
      onPress={handleUpload}
      disabled={isLoading}
      style={({ pressed }) => [styles.cta, isLoading && styles.disabled, pressed && styles.pressed]}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.textInverse} />
      ) : (
        <Text style={styles.ctaText}>Upload to CDN</Text>
      )}
    </Pressable>
  );

  return (
    <Screen
      variant="form"
      header={<AppBar title="Upload Document" showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Filename</Text>
          <TextInput
            style={styles.input}
            value={fileName}
            onChangeText={setFileName}
            placeholder="brochure.pdf"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            onSubmitEditing={() => mimeRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>MIME Type</Text>
          <TextInput
            ref={mimeRef}
            style={styles.input}
            value={mimeType}
            onChangeText={setMimeType}
            placeholder="application/pdf"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            returnKeyType="next"
            onSubmitEditing={() => uriRef.current?.focus()}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>File URI (file:// or content://)</Text>
          <TextInput
            ref={uriRef}
            style={styles.input}
            value={fileUri}
            onChangeText={setFileUri}
            placeholder="file:///path/to/document.pdf"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            returnKeyType="done"
            onSubmitEditing={handleUpload}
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
