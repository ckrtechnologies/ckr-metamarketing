import React from 'react';
import { StyleSheet, View } from 'react-native';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { colors, spacing } from '../../../theme/tokens';

export default function ScreenFooter({ bottomInset = 0, onLayout, children }) {
  return (
    <KeyboardStickyView offset={{ closed: 0, opened: 0 }}>
      <View
        onLayout={onLayout}
        style={[
          styles.container,
          { paddingBottom: Math.max(bottomInset, spacing.md) },
        ]}
      >
        {children}
      </View>
    </KeyboardStickyView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bgSurface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderDefault,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
