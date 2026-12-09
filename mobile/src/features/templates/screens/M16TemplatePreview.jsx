import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import { useDeleteTemplateMutation } from '../../../store/api';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M16TemplatePreview() {
  const navigation = useNavigation();
  const route = useRoute();
  const { template = {}, wabaId } = route.params || {};
  const userRole = useSelector(state => state.auth.user?.role);
  const [deleteTemplate, { isLoading: deleting }] = useDeleteTemplateMutation();

  const components = template.components || [];
  const headerComp = components.find(c => c.type === 'HEADER');
  const bodyComp = components.find(c => c.type === 'BODY');
  const footerComp = components.find(c => c.type === 'FOOTER');
  const buttonsComp = components.find(c => c.type === 'BUTTONS');

  function handleDelete() {
    Alert.alert('Delete Template', `Delete "${template.name}" from Meta?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTemplate({ wabaId, name: template.name }).unwrap();
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', err?.data?.error || 'Could not delete template.');
          }
        },
      },
    ]);
  }

  return (
    <Screen
      variant="scroll"
      header={
        <AppBar
          title={template.name || 'Template'}
          subtitle={`${template.category || ''} · ${template.status || ''}`}
          showBack
          showAvatar={false}
        />
      }
    >
      <View style={styles.waCanvas}>
        <View style={styles.bubble}>
          {headerComp?.text ? <Text style={styles.headerText}>{headerComp.text}</Text> : null}
          {headerComp?.format && !headerComp?.text ? (
            <View style={styles.mediaTag}>
              <Text style={styles.mediaTagText}>{headerComp.format} HEADER</Text>
            </View>
          ) : null}
          <Text style={styles.bodyText}>{bodyComp?.text || 'No body text'}</Text>
          {footerComp?.text ? <Text style={styles.footerText}>{footerComp.text}</Text> : null}
          {Array.isArray(buttonsComp?.buttons) && buttonsComp.buttons.length > 0 ? (
            <View style={styles.btnList}>
              {buttonsComp.buttons.map((b, idx) => (
                <View key={idx} style={styles.waBtn}>
                  <Text style={styles.waBtnText}>{b.text}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </View>

      {(userRole === 'owner' || userRole === 'admin') && wabaId ? (
        <Pressable onPress={handleDelete} disabled={deleting} style={styles.delBtn}>
          <Text style={styles.delBtnText}>{deleting ? 'Deleting...' : 'Delete Template'}</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  waCanvas: {
    backgroundColor: colors.bgSubtle,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  bubble: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerText: { ...typography.subtitle },
  mediaTag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  mediaTagText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  bodyText: { ...typography.body, lineHeight: 20 },
  footerText: { ...typography.micro },
  btnList: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderDefault,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  waBtn: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
    backgroundColor: colors.bgScreen,
    borderRadius: radii.sm,
  },
  waBtnText: { color: colors.info, fontWeight: '600', fontSize: 13 },
  delBtn: {
    height: 44,
    backgroundColor: colors.dangerBg,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  delBtnText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
});
