import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useDispatch } from 'react-redux';
import Screen from '../../../shared/layout/Screen';
import { getToken } from '../../../utils/storage';
import { clearSession } from '../slice';
import { useLazyGetMeQuery } from '../../../store/api';
import { colors, spacing, typography } from '../../../theme/tokens';

export default function M02Splash() {
  const dispatch = useDispatch();
  const [triggerGetMe] = useLazyGetMeQuery();

  useEffect(() => {
    let active = true;
    (async () => {
      const token = await getToken();
      if (!active) return;
      if (!token) {
        dispatch(clearSession());
        return;
      }
      await triggerGetMe();
    })();
    return () => {
      active = false;
    };
  }, [dispatch, triggerGetMe]);

  return (
    <Screen variant="static">
      <View style={styles.center}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>CKR</Text>
        </View>
        <Text style={styles.title}>CKR Meta Marketing</Text>
        <ActivityIndicator size="small" color={colors.primary} style={styles.loader} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.textInverse, fontWeight: '800', fontSize: 18 },
  title: { ...typography.title },
  loader: { marginTop: spacing.sm },
});
