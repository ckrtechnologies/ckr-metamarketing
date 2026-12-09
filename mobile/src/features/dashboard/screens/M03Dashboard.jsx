import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import {
  IconMessageCircle,
  IconSend,
  IconSpeakerphone,
  IconUsers,
} from '../../../shared/ui/Icons';
import Screen from '../../../shared/layout/Screen';
import AppBar from '../../../shared/layout/AppBar';
import KpiTile from '../../../shared/ui/KpiTile';
import SkeletonList from '../../../shared/ui/SkeletonList';
import ErrorRetry from '../../../shared/ui/ErrorRetry';
import EmptyState from '../../../shared/ui/EmptyState';
import { useGetAnalyticsAllQuery } from '../../../store/api';
import { ROUTES } from '../../../navigation/routes';
import { formatCount } from '../../../utils/format';
import { colors, radii, spacing, typography } from '../../../theme/tokens';

export default function M03Dashboard() {
  const navigation = useNavigation();
  const { user, org } = useSelector(state => state.auth);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetAnalyticsAllQuery(7);

  const stats = data?.stats || {};
  const campaigns = data?.campaigns || [];
  const firstName = user?.name?.split(' ')[0] || 'Team';

  return (
    <Screen
      variant="scroll"
      header={<AppBar title="Dashboard" subtitle={org?.name || 'CKR Meta Marketing'} />}
      refreshing={isFetching && !isLoading}
      onRefresh={refetch}
    >
      <View style={styles.greeting}>
        <Text style={styles.hello}>Welcome, {firstName}</Text>
        <Pressable
          onPress={() => navigation.navigate(ROUTES.TAB_CAMPAIGNS)}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.primaryBtnText}>New Campaign</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <SkeletonList count={4} height={84} />
      ) : isError ? (
        <ErrorRetry
          message={error?.data?.error || 'Could not load dashboard metrics.'}
          onRetry={refetch}
        />
      ) : (
        <>
          <View style={styles.kpiGrid}>
            <KpiTile
              label="Campaigns"
              value={formatCount(stats.total_campaigns)}
              accentBg={colors.indigoBg}
              icon={<IconSpeakerphone size={18} color={colors.indigo} />}
              onPress={() => navigation.navigate(ROUTES.TAB_CAMPAIGNS)}
            />
            <KpiTile
              label="Messages Sent"
              value={formatCount(stats.total_recipients)}
              accentBg={colors.primaryBg}
              icon={<IconSend size={18} color={colors.primaryDark} />}
              onPress={() => navigation.navigate(ROUTES.TAB_MORE)}
            />
            <KpiTile
              label="Contacts"
              value={formatCount(stats.total_contacts)}
              accentBg={colors.infoBg}
              icon={<IconUsers size={18} color={colors.info} />}
              onPress={() => navigation.navigate(ROUTES.TAB_CONTACTS)}
            />
            <KpiTile
              label="Open Chats"
              value={formatCount(stats.open_conversations)}
              accentBg={colors.warningBg}
              icon={<IconMessageCircle size={18} color={colors.warning} />}
              onPress={() => navigation.navigate(ROUTES.TAB_CHAT)}
            />
          </View>

          <Text style={styles.sectionTitle}>Recent Campaigns</Text>
          {campaigns.length === 0 ? (
            <EmptyState
              title="No campaigns yet"
              subtitle="Create your first WhatsApp broadcast campaign."
              actionLabel="Go to Campaigns"
              onAction={() => navigation.navigate(ROUTES.TAB_CAMPAIGNS)}
            />
          ) : (
            <View style={styles.list}>
              {campaigns.slice(0, 5).map(c => (
                <Pressable
                  key={c.id}
                  onPress={() => navigation.navigate(ROUTES.TAB_CAMPAIGNS)}
                  style={styles.row}
                >
                  <View style={styles.rowLeft}>
                    <Text style={styles.rowTitle} numberOfLines={1}>{c.name}</Text>
                    <Text style={styles.rowSub}>{c.status || 'draft'}</Text>
                  </View>
                  <Text style={styles.rowMetric}>
                    {formatCount(c.delivered_count || c.total_recipients || 0)}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  hello: { ...typography.title },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  pressed: { opacity: 0.88 },
  primaryBtnText: { color: colors.textInverse, fontSize: 13, fontWeight: '700' },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.subtitle,
    marginBottom: spacing.md,
  },
  list: { gap: spacing.sm },
  row: {
    backgroundColor: colors.bgSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: { flex: 1, marginRight: spacing.md, gap: 2 },
  rowTitle: { ...typography.body, fontWeight: '600' },
  rowSub: { ...typography.micro, textTransform: 'capitalize' },
  rowMetric: { ...typography.subtitle, color: colors.primaryDark },
});
