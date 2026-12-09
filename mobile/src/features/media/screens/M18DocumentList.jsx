import React, { useRef, useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { IconPlus } from '../../../shared/ui/Icons';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import Sheet from '../../../shared/ui/Sheet';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import EmptyState from '../../../shared/ui/EmptyState';
import { useDeleteMediaMutation, useListMediaQuery } from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import { formatDate } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

function formatBytes(bytes) {
  const b = Number(bytes || 0);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

export default function M18DocumentList() {
  const navigation = useNavigation();
  const sheetRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useListMediaQuery();
  const [deleteMedia] = useDeleteMediaMutation();

  const files = data?.files || [];

  function openActions(file) {
    setSelectedFile(file);
    sheetRef.current?.present();
  }

  async function handleShare() {
    sheetRef.current?.dismiss();
    if (!selectedFile?.url) return;
    await Share.share({ message: selectedFile.url, url: selectedFile.url });
  }

  function handleDelete() {
    const file = selectedFile;
    sheetRef.current?.dismiss();
    if (!file) return;
    Alert.alert('Delete Document', `Delete "${file.filename}" from CDN?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteMedia(file.filename).unwrap();
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Could not delete document.');
          }
        },
      },
    ]);
  }

  const addBtn = (
    <Pressable
      onPress={() => navigation.navigate(ROUTES.M19_DOCUMENT_UPLOAD)}
      style={styles.addBtn}
      hitSlop={8}
      accessibilityLabel="Upload document"
    >
      <IconPlus size={18} color={colors.textInverse} />
    </Pressable>
  );

  return (
    <Screen
      variant="list"
      header={<AppBar title="Documents" showBack showAvatar={false} rightAction={addBtn} />}
    >
      {isLoading ? (
        <SkeletonList count={5} height={66} />
      ) : isError ? (
        <ErrorRetry message={error?.data?.error || 'Could not load documents.'} onRetry={refetch} />
      ) : files.length === 0 ? (
        <EmptyState
          title="No documents uploaded"
          subtitle="Upload PDFs or media files to use in WhatsApp campaigns."
          actionLabel="Upload Document"
          onAction={() => navigation.navigate(ROUTES.M19_DOCUMENT_UPLOAD)}
        />
      ) : (
        <FlashList
          data={files}
          keyExtractor={item => item.filename}
          estimatedItemSize={68}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          renderItem={({ item }) => (
            <Pressable onPress={() => openActions(item)} style={styles.row}>
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>{item.filename}</Text>
                <Text style={styles.sub}>
                  {formatBytes(item.size)} · {formatDate(item.created_at)}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}

      <Sheet sheetRef={sheetRef} snapPoints={['28%']}>
        <Text style={styles.sheetTitle} numberOfLines={1}>
          {selectedFile?.filename || 'Document'}
        </Text>
        <Pressable onPress={handleShare} style={styles.sheetAction}>
          <Text style={styles.sheetActionText}>Share CDN URL</Text>
        </Pressable>
        <Pressable onPress={handleDelete} style={styles.sheetAction}>
          <Text style={[styles.sheetActionText, styles.dangerText]}>Delete Document</Text>
        </Pressable>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  rowMain: { gap: 3 },
  name: { ...typography.body, fontWeight: '700' },
  sub: { ...typography.caption },
  sheetTitle: { ...typography.subtitle, marginBottom: spacing.md },
  sheetAction: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  sheetActionText: { ...typography.body, fontWeight: '600' },
  dangerText: { color: colors.danger },
});
