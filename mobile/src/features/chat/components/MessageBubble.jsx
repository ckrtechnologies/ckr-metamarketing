import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatTime } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function MessageBubble({ item }) {
  const isOut = item.direction === 'outbound';
  return (
    <View style={[styles.bubbleWrap, isOut ? styles.wrapOut : styles.wrapIn]}>
      <View style={[styles.bubble, isOut ? styles.bubbleOut : styles.bubbleIn]}>
        <Text style={[styles.msgText, isOut && styles.msgTextOut]}>
          {item.body || `[${item.type || 'media'}]`}
        </Text>
        <Text style={[styles.msgMeta, isOut && styles.msgMetaOut]}>
          {formatTime(item.created_at)}
          {isOut && item.status ? ` · ${item.status}` : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubbleWrap: { marginBottom: spacing.sm, flexDirection: 'row' },
  wrapOut: { justifyContent: 'flex-end' },
  wrapIn: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 4,
  },
  bubbleIn: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  bubbleOut: { backgroundColor: colors.primary },
  msgText: { ...typography.body, lineHeight: 20 },
  msgTextOut: { color: colors.textInverse },
  msgMeta: { fontSize: 10, color: colors.textMuted, alignSelf: 'flex-end' },
  msgMetaOut: { color: colors.primaryBg },
});
