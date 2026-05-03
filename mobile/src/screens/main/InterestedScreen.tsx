import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/theme/tokens';

interface InterestRow {
  sessionId: string;
  activityId: string;
  activityName: string;
  venueName: string;
  startAt: string;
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

// S3.1 — Interested list.
export function InterestedScreen() {
  const insets = useSafeAreaInsets();
  const [interests, setInterests] = useState<InterestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInterests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error: dbErr } = await supabase
        .from('session_interests')
        .select(
          `session_id, activity_id, status,
           sessions!inner ( start_at,
             activities!inner ( name, venues!inner ( name ) )
           )`,
        )
        .eq('user_id', user.id)
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (dbErr) throw dbErr;

      const rows: InterestRow[] = (data ?? []).map((row) => {
        const session = row.sessions as unknown as {
          start_at: string;
          activities: { name: string; venues: { name: string } };
        };
        return {
          sessionId: row.session_id,
          activityId: row.activity_id,
          activityName: session.activities.name,
          venueName: session.activities.venues.name,
          startAt: session.start_at,
        };
      });

      setInterests(rows);
    } catch {
      setError("That didn't go through. Probably us, not you. Try again in a sec.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInterests(); }, [fetchInterests]);

  const handleRemove = async (sessionId: string) => {
    setInterests((prev) => prev.filter((r) => r.sessionId !== sessionId));
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from('session_interests')
      .update({ status: 'cancelled' })
      .eq('user_id', user.id)
      .eq('session_id', sessionId);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="interested-screen">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="interested-screen">
        <Text style={styles.errorText}>{error}</Text>
        <Pressable onPress={fetchInterests} style={styles.retryBtn}>
          <Text style={styles.retryBtnText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (interests.length === 0) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="interested-screen">
        <Text style={styles.header}>Interested</Text>
        <Text style={styles.emptyText}>
          Nothing here yet. Swipe right on the Discover tab to start a list.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]} testID="interested-screen">
      <Text style={[styles.header, { paddingHorizontal: spacing.lg }]}>Interested</Text>
      <FlatList
        data={interests}
        keyExtractor={(item) => item.sessionId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row} testID="interest-row">
            <View style={styles.rowInfo}>
              <Text style={styles.activityName} numberOfLines={1}>{item.activityName}</Text>
              <Text style={styles.venueName} numberOfLines={1}>{item.venueName}</Text>
              <Text style={styles.dateText}>{formatDate(item.startAt)}</Text>
            </View>
            <Pressable
              onPress={() => handleRemove(item.sessionId)}
              style={styles.removeBtn}
              accessibilityLabel="Remove"
              testID="remove-button"
            >
              <Text style={styles.removeBtnText}>Remove</Text>
            </Pressable>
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
  list: { paddingHorizontal: spacing.md, gap: spacing.sm },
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
  removeBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  removeBtnText: { fontSize: 12, color: colors.textSecondary },
  errorText: { fontSize: 15, color: colors.error, textAlign: 'center' },
  retryBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill },
  retryBtnText: { color: '#fff', fontWeight: '600' },
  emptyText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});
