import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import { colors, spacing } from '../../theme/tokens';

function renderBackdrop(props) {
  return <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />;
}

export default function Sheet({ sheetRef, snapPoints = ['45%'], children }) {
  const points = useMemo(() => snapPoints, [snapPoints]);

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={points}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      backgroundStyle={styles.background}
      handleIndicatorStyle={styles.indicator}
      backdropComponent={renderBackdrop}
    >
      <BottomSheetView style={styles.content}>{children}</BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: colors.bgSurface },
  indicator: { backgroundColor: colors.borderStrong },
  content: { flex: 1, padding: spacing.lg },
});
