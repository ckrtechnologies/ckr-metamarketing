import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../../theme/tokens';

export default function SkeletonList({ count = 4, height = 68 }) {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={[styles.item, { height }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md, padding: spacing.lg },
  item: {
    backgroundColor: colors.bgSubtle,
    borderRadius: radii.md,
  },
});
