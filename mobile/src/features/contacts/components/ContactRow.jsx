import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../../theme/tokens';

export default function ContactRow({ item, isSelected, onPress, onLongPress }) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.row, isSelected && styles.rowSelected]}
    >
      <View style={styles.rowMain}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name || item.phone}
        </Text>
        <Text style={styles.phone} numberOfLines={1}>{item.phone}</Text>
      </View>
      <Text style={[styles.status, item.opted_out && styles.statusOut]}>
        {item.opted_out ? 'Opted out' : 'Active'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowSelected: { backgroundColor: colors.primaryBg },
  rowMain: { flex: 1, marginRight: spacing.md, gap: 2 },
  name: { ...typography.body, fontWeight: '700' },
  phone: { ...typography.caption },
  status: { fontSize: 12, fontWeight: '600', color: colors.primaryDark },
  statusOut: { color: colors.danger },
});
