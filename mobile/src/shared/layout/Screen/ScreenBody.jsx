import React from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { sizing, spacing } from '../../../theme/tokens';

export default function ScreenBody({
  variant = 'scroll',
  footerHeight = 0,
  bottomInset = 0,
  refreshing = false,
  onRefresh,
  contentContainerStyle,
  children,
}) {
  const bottomPad = (footerHeight > 0 ? footerHeight + spacing.md : bottomInset + spacing.lg);

  if (variant === 'static' || variant === 'map' || variant === 'list' || variant === 'chat') {
    return <View style={styles.flex}>{children}</View>;
  }

  const refreshControl = onRefresh ? (
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  ) : undefined;

  if (variant === 'form') {
    return (
      <KeyboardAwareScrollView
        style={styles.flex}
        mode={Platform.OS === 'android' ? 'layout' : 'insets'}
        bottomOffset={footerHeight + sizing.keyboardCtaGap + 12}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={refreshControl}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomPad },
          contentContainerStyle,
        ]}
      >
        {children}
      </KeyboardAwareScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.flex}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={refreshControl}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: bottomPad },
        contentContainerStyle,
      ]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
});
