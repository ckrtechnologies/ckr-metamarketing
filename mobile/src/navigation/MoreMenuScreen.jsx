import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconBrandWhatsapp,
  IconChartBar,
  IconChevronRight,
  IconFileText,
  IconTemplate,
} from '../shared/ui/Icons';
import Screen from '../shared/layout/Screen';
import AppBar from '../shared/layout/AppBar';
import { ROUTES } from './routes';
import { colors, radii, spacing, typography } from '../theme/tokens';

const MENU_ITEMS = [
  {
    route: ROUTES.M15_TEMPLATE_LIST,
    title: 'Templates',
    subtitle: 'Browse, preview & submit Meta templates',
    bg: colors.primaryBg,
    icon: <IconTemplate size={20} color={colors.primaryDark} />,
  },
  {
    route: ROUTES.M18_DOCUMENT_LIST,
    title: 'Documents',
    subtitle: 'Manage CDN PDFs & media files',
    bg: colors.purpleBg,
    icon: <IconFileText size={20} color={colors.purple} />,
  },
  {
    route: ROUTES.M20_REPORTS,
    title: 'Reports',
    subtitle: 'Delivery funnels & campaign analytics',
    bg: colors.warningBg,
    icon: <IconChartBar size={20} color={colors.warning} />,
  },
  {
    route: ROUTES.M21_WABA_LIST,
    title: 'WA Numbers',
    subtitle: 'Connected WhatsApp Business accounts',
    bg: colors.infoBg,
    icon: <IconBrandWhatsapp size={20} color={colors.info} />,
  },
];

export default function MoreMenuScreen() {
  const navigation = useNavigation();

  return (
    <Screen variant="scroll" header={<AppBar title="More" subtitle="Tools & Settings" />}>
      <View style={styles.list}>
        {MENU_ITEMS.map(item => (
          <Pressable
            key={item.route}
            onPress={() => navigation.navigate(item.route)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={[styles.iconBox, { backgroundColor: item.bg }]}>{item.icon}</View>
            <View style={styles.rowMain}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.sub}>{item.subtitle}</Text>
            </View>
            <IconChevronRight size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pressed: { opacity: 0.86 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMain: { flex: 1, gap: 2 },
  title: { ...typography.subtitle },
  sub: { ...typography.caption },
});
