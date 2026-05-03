import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/theme/tokens';

interface GroupRow {
  groupId: string;
  status: string;
  size: number;
  maxMinGroupSize: number;
  lockedAt: string | null;
  activityName: string;
  venueName: string;
  startAt: string | null;
  eventTitle: string | null;
  unreadCount: number;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// S5.1 — Groups tab: upcoming locked groups + forming candidate groups.
export function GroupsScreen() {
  const insets = useSafeAreaInsets();
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch groups this user belongs to, not yet completed/cancelled.
      const { data, error: dbErr } = await supabase
        .from('group_members')
        .select(
          `group_id, left_at,
           groups!inner (
             id, status, size, max_min_group_size, locked_at,
             session_id, event_id,
             sessions ( start_at, activities ( name, venues ( name ) ) ),
             events ( title )
           )`,
        )
        .eq('user_id', user.id)
        .is('left_at', null)
        .in('groups.status', ['candidate', 'locked'])
        .order('groups(locked_at)', { ascending: true });

      if (dbErr) throw dbErr;

      const rows: GroupRow[] = (data ?? []).map((member) => {
        const group = member.groups as unknown as {
          id: string;
          status: string;
          size: number;
          max_min_group_size: number;
          locked_at: string | null;
          sessions: { start_at: string; activities: { name: string; venues: { name: string } } } | null;
          events: { title: string } | null;
        };

        const activityName = group.sessions?.activities?.name ?? 'Activity';
        const venueName = group.sessions?.activities?.venues?.name ?? '';
        const startAt = group.sessions?.start_at ?? null;
        const eventTitle = group.events?.title ?? null;

        return {
          groupId: group.id,
          status: group.status,
          size: group.size,
          maxMinGroupSize: group.max_min_group_size,
          lockedAt: group.locked_at,
          activityName,
          venueName,
          startAt,
          eventTitle,
          unreadCount: 0,
        };
      });

      setGroups(rows);
    } catch {
      setError("That didn't go through. Probably us, not you. Try again in a sec.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchGroups(); }, [fetchGroups]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="groups-screen">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="groups-screen">
        <Text style={styles.errorText}>{error}</Text>
        <Pressable onPress={fetchGroups} style={styles.retryBtn}>
          <Text style={styles.retryBtnText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (groups.length === 0) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="groups-screen">
        <Text style={styles.header}>Groups</Text>
        <Text style={styles.emptyText}>
          Nothing locked in yet. We'll text you the second it locks.
        </Text>
      </View>
    );
  }

  const upcoming = groups.filter((g) => g.status === 'locked');
  const forming = groups.filter((g) => g.status === 'candidate');
  const sections = [
    ...(upcoming.length > 0 ? [{ title: 'Upcoming', data: upcoming }] : []),
    ...(forming.length > 0 ? [{ title: 'Forming', data: forming }] : []),
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]} testID="groups-screen">
      <Text style={[styles.header, { paddingHorizontal: spacing.lg }]}>Groups</Text>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.groupId}
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.row} testID="group-row">
            <View style={styles.rowInfo}>
              <Text style={styles.activityName} numberOfLines={1}>
                {item.eventTitle ?? item.activityName}
              </Text>
              <Text style={styles.venueName} numberOfLines={1}>{item.venueName}</Text>
              {item.startAt && (
                <Text style={styles.dateText}>{formatDate(item.startAt)}</Text>
              )}
              <Text style={styles.sizeText}>
                {item.status === 'locked'
                  ? `${item.size} people`
                  : `${item.size} / ${item.maxMinGroupSize} needed`}
              </Text>
            </View>
            <View style={[styles.statusChip, item.status === 'locked' ? styles.lockedChip : styles.formingChip]}>
              <Text style={[styles.statusChipText, item.status === 'locked' ? styles.lockedText : styles.formingText]}>
                {item.status === 'locked' ? 'Locked' : 'Forming'}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  centered: { alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  header: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, paddingVertical: spacing.md },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.sm,
  },
  list: { paddingHorizontal: spacing.md, gap: spacing.sm, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 252, 246, 0.88)',
    borderRadius: radius.lg,
    padding: spacing.md,
    shadowColor: '#2A2520',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  rowInfo: { flex: 1, gap: 2 },
  activityName: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  venueName: { fontSize: 13, color: colors.textSecondary, fontStyle: 'italic' },
  dateText: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  sizeText: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  statusChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginLeft: spacing.sm,
  },
  lockedChip: { backgroundColor: 'rgba(85, 107, 47, 0.15)' },
  formingChip: { backgroundColor: 'rgba(196, 102, 62, 0.12)' },
  statusChipText: { fontSize: 12, fontWeight: '600' },
  lockedText: { color: colors.primary },
  formingText: { color: colors.accentWarm },
  errorText: { fontSize: 15, color: colors.error, textAlign: 'center' },
  retryBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill },
  retryBtnText: { color: '#fff', fontWeight: '600' },
  emptyText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});
