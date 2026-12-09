import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IconArrowLeft, IconUser } from '../ui/Icons';
import { ROUTES } from '../../navigation/routes';
import { colors, radii, sizing, spacing, typography } from '../../theme/tokens';

export default function AppBar({
  title,
  subtitle,
  showBack = false,
  showAvatar = true,
  rightAction = null,
}) {
  const navigation = useNavigation();

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {showBack && (
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.iconBtn}
            hitSlop={8}
            accessibilityLabel="Go back"
          >
            <IconArrowLeft size={22} color={colors.textPrimary} />
          </Pressable>
        )}
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
      </View>

      <View style={styles.right}>
        {rightAction}
        {showAvatar && (
          <Pressable
            onPress={() => navigation.navigate(ROUTES.M23_ACCOUNT)}
            style={styles.avatar}
            hitSlop={8}
            accessibilityLabel="Account"
          >
            <IconUser size={18} color={colors.primaryDark} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: sizing.appBarHeight,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bgSurface,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: { flex: 1 },
  title: {
    ...typography.subtitle,
    fontSize: 17,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.micro,
    color: colors.textSecondary,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryBg,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
