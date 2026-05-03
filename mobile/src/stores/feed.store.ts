import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { FeedCard, SwipeDirection } from '@/lib/types';

interface FeedState {
  cards: FeedCard[];
  currentIndex: number;
  loading: boolean;
  error: string | null;
  seenActivityIds: Set<string>;
  fetchFeed: (userLat?: number, userLng?: number) => Promise<void>;
  swipe: (direction: SwipeDirection, card: FeedCard) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

function calcDistanceMi(
  userLat: number,
  userLng: number,
  venueLat: number,
  venueLng: number,
): number {
  const R = 3958.8;
  const dLat = ((venueLat - userLat) * Math.PI) / 180;
  const dLng = ((venueLng - userLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((userLat * Math.PI) / 180) *
      Math.cos((venueLat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatPrice(min: number | null, max: number | null, isFree: boolean): string {
  if (isFree) return 'Free';
  if (min != null && max != null) return `$${min}–${max}`;
  if (min != null) return `From $${min}`;
  if (max != null) return `Up to $${max}`;
  return 'Free';
}

export const useFeedStore = create<FeedState>((set, get) => ({
  cards: [],
  currentIndex: 0,
  loading: false,
  error: null,
  seenActivityIds: new Set(),

  fetchFeed: async (userLat?: number, userLng?: number) => {
    set({ loading: true, error: null });
    try {
      const { seenActivityIds } = get();
      const now = new Date().toISOString();

      // Join sessions → activities → venues.
      // Pull the next ~30 upcoming open sessions, excluding already-seen activities.
      const { data, error } = await supabase
        .from('sessions')
        .select(
          `
          id,
          start_at,
          expected_end_at,
          status,
          activities!inner (
            id,
            name,
            short_brief,
            description,
            hero_image_url,
            price_min,
            price_max,
            is_free,
            venues!inner (
              id,
              name,
              city,
              lat,
              lng
            )
          )
        `,
        )
        .eq('status', 'open')
        .gt('start_at', now)
        .order('start_at', { ascending: true })
        .limit(30);

      if (error) throw error;

      if (!data || data.length === 0) {
        set({ cards: [], loading: false });
        return;
      }

      // Count interested users per session.
      const sessionIds = data.map((s) => s.id);
      const { data: interestCounts } = await supabase
        .from('session_interests')
        .select('session_id')
        .in('session_id', sessionIds)
        .eq('status', 'open');

      const countMap: Record<string, number> = {};
      (interestCounts ?? []).forEach((row) => {
        countMap[row.session_id] = (countMap[row.session_id] ?? 0) + 1;
      });

      const cards: FeedCard[] = [];
      for (const session of data) {
        const activity = session.activities as unknown as {
          id: string;
          name: string;
          short_brief: string;
          description: string | null;
          hero_image_url: string | null;
          price_min: number | null;
          price_max: number | null;
          is_free: boolean;
          venues: {
            id: string;
            name: string;
            city: string;
            lat: number | null;
            lng: number | null;
          };
        };

        if (seenActivityIds.has(activity.id)) continue;

        const venue = activity.venues;
        const distanceMi =
          userLat != null && userLng != null && venue.lat != null && venue.lng != null
            ? Math.round(calcDistanceMi(userLat, userLng, venue.lat, venue.lng) * 10) / 10
            : null;

        cards.push({
          activityId: activity.id,
          sessionId: session.id,
          activityName: activity.name,
          shortBrief: activity.short_brief,
          description: activity.description,
          heroImageUrl: activity.hero_image_url,
          venueName: venue.name,
          venueCity: venue.city,
          priceMin: activity.price_min,
          priceMax: activity.price_max,
          isFree: activity.is_free,
          startAt: session.start_at,
          interestedCount: countMap[session.id] ?? 0,
          distanceMi,
        });
      }

      set({ cards, currentIndex: 0, loading: false });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "That didn't go through. Probably us, not you.";
      set({ error: message, loading: false });
    }
  },

  swipe: async (direction: SwipeDirection, card: FeedCard) => {
    const { currentIndex, seenActivityIds } = get();

    // Advance card stack immediately (optimistic).
    set({
      currentIndex: currentIndex + 1,
      seenActivityIds: new Set([...seenActivityIds, card.activityId]),
    });

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('swipes').insert({
        user_id: user.id,
        activity_id: card.activityId,
        direction,
      });

      if (direction === 'right') {
        await supabase.from('session_interests').upsert({
          user_id: user.id,
          session_id: card.sessionId,
          activity_id: card.activityId,
          status: 'open',
        });
      }
    } catch {
      // Swipe persistence failure is non-fatal — the optimistic UI advance stands.
    }
  },

  clearError: () => set({ error: null }),

  reset: () =>
    set({ cards: [], currentIndex: 0, loading: false, error: null, seenActivityIds: new Set() }),
}));

export { formatPrice };
