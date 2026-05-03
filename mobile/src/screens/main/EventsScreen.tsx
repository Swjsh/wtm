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
import type { AppEvent } from '@/lib/types';

function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// S11.1 — Events calendar surface. Shows approved upcoming events.
export function EventsScreen() {
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myInterests, setMyInterests] = useState<Set<string>>(new Set());

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const now = new Date().toISOString();
      const { data, error: dbErr } = await supabase
        .from('events')
        .select('*')
        .eq('status', 'approved')
        .gt('start_at', now)
        .order('start_at', { ascending: true })
        .limit(50);

      if (dbErr) throw dbErr;
      setEvents((data as AppEvent[]) ?? []);

      // Fetch user's interests for these events.
      const { data: { user } } = await supabase.auth.getUser();
      if (user && data && data.length > 0) {
        const { data: interests } = await supabase
          .from('event_interests')
          .select('event_id')
          .eq('user_id', user.id)
          .in('event_id', data.map((e) => e.id));
        setMyInterests(new Set((interests ?? []).map((i) => i.event_id)));
      }
    } catch {
      setError("That didn't go through. Probably us, not you. Try again in a sec.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleInterest = async (eventId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (myInterests.has(eventId)) {
      setMyInterests((prev) => { const next = new Set(prev); next.delete(eventId); return next; });
      await supabase.from('event_interests').delete().eq('user_id', user.id).eq('event_id', eventId);
    } else {
      setMyInterests((prev) => new Set([...prev, eventId]));
      await supabase.from('event_interests').upsert({ user_id: user.id, event_id: eventId });
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="events-screen">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="events-screen">
        <Text style={styles.errorText}>{error}</Text>
        <Pressable onPress={fetchEvents} style={styles.retryBtn}>
          <Text style={styles.retryBtnText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (events.length === 0) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="events-screen">
        <Text style={styles.header}>Events</Text>
        <Text style={styles.emptyText}>
          Nothing on the calendar yet — submit something or check back tomorrow.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]} testID="events-screen">
      <Text style={[styles.header, { paddingHorizontal: spacing.lg }]}>Events</Text>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const interested = myInterests.has(item.id);
          return (
            <View style={styles.row} testID="event-row">
              <View style={styles.rowInfo}>
                <Text style={styles.eventTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.eventDate}>{formatEventDate(item.start_at)}</Text>
                <Text style={styles.eventLocation} numberOfLines={1}>{item.location_text}</Text>
                {item.is_weather_sensitive && (
                  <Text style={styles.outdoorChip}>Outdoor</Text>
                )}
              </View>
              <Pressable
                onPress={() => handleInterest(item.id)}
                style={[styles.interestBtn, interested ? styles.interestBtnActive : styles.interestBtnInactive]}
                accessibilityLabel={interested ? 'Remove interest' : "I'm interested"}
                testID="event-interest-button"
              >
                <Text style={[styles.interestBtnText, interested ? styles.interestBtnTextActive : styles.interestBtnTextInactive]}>
                  {interested ? '✓ In' : 'Interested'}
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  centered: { alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  header: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, paddingVertical: spacing.md },
  list: { paddingHorizontal: spacing.md, gap: spacing.sm, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  eventTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, lineHeight: 20 },
  eventDate: { fontSize: 12, color: colors.textSecondary, marginTop: 3 },
  eventLocation: { fontSize: 12, color: colors.textSecondary },
  outdoorChip: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
    marginTop: 4,
    backgroundColor: 'rgba(85, 107, 47, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  interestBtn: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    marginLeft: spacing.sm,
    marginTop: 2,
  },
  interestBtnActive: { backgroundColor: colors.primary },
  interestBtnInactive: { borderWidth: 1.5, borderColor: colors.primary },
  interestBtnText: { fontSize: 12, fontWeight: '600' },
  interestBtnTextActive: { color: '#fff' },
  interestBtnTextInactive: { color: colors.primary },
  errorText: { fontSize: 15, color: colors.error, textAlign: 'center' },
  retryBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill },
  retryBtnText: { color: '#fff', fontWeight: '600' },
  emptyText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});
