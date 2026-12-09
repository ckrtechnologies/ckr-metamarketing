import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SystemBars } from 'react-native-edge-to-edge';
import { colors, sizing, theme } from '../../../theme/tokens';
import ScreenBody from './ScreenBody';
import ScreenFooter from './ScreenFooter';
import useScreenEdges from './useScreenEdges';

export default function Screen({
  variant = 'scroll',
  header = null,
  footer = null,
  footerHeight: footerHeightProp = null,
  barStyle = 'light',
  edges,
  background = 'bg-screen',
  children,
  ...rest
}) {
  const insets = useSafeAreaInsets();
  const [measuredFooterHeight, setMeasuredFooterHeight] = useState(0);
  const { top, bottom } = useScreenEdges({
    hasHeader: !!header,
    hasFooter: !!footer,
    override: edges,
  });

  const effectiveFooterHeight = footer
    ? footerHeightProp || measuredFooterHeight || sizing.bottomCtaHeight
    : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.color[background] || colors.bgScreen }]}>
      <SystemBars style={barStyle} />
      {header ? (
        <View style={[styles.headerWrap, { paddingTop: insets.top }]}>
          {header}
        </View>
      ) : (
        top && <View style={[styles.statusBarBg, { height: insets.top }]} />
      )}
      {variant === 'chat' ? (
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <ScreenBody
            variant={variant}
            footerHeight={effectiveFooterHeight}
            bottomInset={bottom ? insets.bottom : 0}
            {...rest}
          >
            {children}
          </ScreenBody>
          {footer && (
            <ScreenFooter
              sticky={false}
              bottomInset={insets.bottom}
              onLayout={e => setMeasuredFooterHeight(e.nativeEvent.layout.height)}
            >
              {footer}
            </ScreenFooter>
          )}
        </KeyboardAvoidingView>
      ) : (
        <>
          <ScreenBody
            variant={variant}
            footerHeight={effectiveFooterHeight}
            bottomInset={bottom ? insets.bottom : 0}
            {...rest}
          >
            {children}
          </ScreenBody>
          {footer && (
            <ScreenFooter
              bottomInset={insets.bottom}
              onLayout={e => setMeasuredFooterHeight(e.nativeEvent.layout.height)}
            >
              {footer}
            </ScreenFooter>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  statusBarBg: { backgroundColor: colors.textPrimary },
  headerWrap: {
    backgroundColor: colors.textPrimary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
});
