import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { useUploadMediaMutation } from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M19DocumentUpload() {
  const navigation = useNavigation();
  const [selectedFile, setSelectedFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [uploadMedia, { isLoading }] = useUploadMediaMutation();

  async function handlePickFile() {
    setErrorMsg('');
    try {
      const [res] = await pick({ type: [types.allFiles] });
      if (res) {
        setSelectedFile({
          uri: res.uri,
          name: res.name || `document_${Date.now()}.pdf`,
          type: res.type || 'application/octet-stream',
          size: res.size,
        });
      }
    } catch (err) {
      if (!isErrorWithCode(err) || err.code !== errorCodes.OPERATION_CANCELED) {
        setErrorMsg(err?.message || 'Could not pick file.');
      }
    }
  }

  async function handleUpload() {
    if (!selectedFile?.uri) {
      setErrorMsg('Please choose a file from your device first.');
      return;
    }
    setErrorMsg('');
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: selectedFile.uri,
        name: selectedFile.name,
        type: selectedFile.type,
      });
      await uploadMedia(formData).unwrap();
      Alert.alert('Uploaded', 'Document uploaded to CDN.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setErrorMsg(err?.data?.error || err?.error || 'Could not upload document.');
    }
  }

  const footer = (
    <Pressable
      onPress={handleUpload}
      disabled={isLoading || !selectedFile}
      style={({ pressed }) => [
        styles.cta,
        (isLoading || !selectedFile) && styles.disabled,
        pressed && styles.pressed,
      ]}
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
      variant="scroll"
      header={<AppBar title="Upload Document" showBack showAvatar={false} />}
      footer={footer}
    >
      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <Pressable
        onPress={handlePickFile}
        style={({ pressed }) => [styles.pickerBox, pressed && styles.pressed]}
      >
        <Text style={styles.pickerTitle}>
          {selectedFile ? 'Change Selected File' : 'Choose File from Device'}
        </Text>
        <Text style={styles.pickerSub}>
          PDF, Image, Video, or Document (up to 50 MB)
        </Text>
      </Pressable>

      {selectedFile ? (
        <View style={styles.fileCard}>
          <Text style={styles.fileLabel}>Selected File</Text>
          <Text style={styles.fileName} numberOfLines={2}>{selectedFile.name}</Text>
          <Text style={styles.fileMeta}>{selectedFile.type}</Text>
        </View>
      ) : null}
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
  pickerBox: {
    backgroundColor: colors.primaryBg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    borderRadius: radii.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  pickerTitle: { ...typography.subtitle, color: colors.primaryDark },
  pickerSub: { ...typography.caption, textAlign: 'center' },
  fileCard: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.lg,
    gap: 4,
  },
  fileLabel: { ...typography.micro, textTransform: 'uppercase' },
  fileName: { ...typography.subtitle },
  fileMeta: { ...typography.caption },
  cta: {
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.88 },
  ctaText: { color: colors.textInverse, fontSize: 15, fontWeight: '700' },
});
