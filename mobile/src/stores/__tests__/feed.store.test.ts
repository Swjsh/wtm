import { useFeedStore, formatPrice } from '../feed.store';

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      gt: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      insert: jest.fn(() => Promise.resolve({ error: null })),
      upsert: jest.fn(() => Promise.resolve({ error: null })),
    })),
    auth: {
      getUser: jest.fn(() =>
        Promise.resolve({ data: { user: { id: 'user-1' } } }),
      ),
    },
  },
}));

describe('formatPrice', () => {
  it('returns Free when isFree=true', () => {
    expect(formatPrice(null, null, true)).toBe('Free');
  });

  it('formats a range', () => {
    expect(formatPrice(20, 35, false)).toBe('$20–35');
  });

  it('formats min-only', () => {
    expect(formatPrice(10, null, false)).toBe('From $10');
  });

  it('formats max-only', () => {
    expect(formatPrice(null, 50, false)).toBe('Up to $50');
  });

  it('falls back to Free when all null and isFree=false', () => {
    expect(formatPrice(null, null, false)).toBe('Free');
  });
});

describe('useFeedStore', () => {
  beforeEach(() => {
    useFeedStore.setState({
      cards: [],
      currentIndex: 0,
      loading: false,
      error: null,
      seenActivityIds: new Set(),
    });
  });

  it('initializes with empty state', () => {
    const state = useFeedStore.getState();
    expect(state.cards).toEqual([]);
    expect(state.currentIndex).toBe(0);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('clearError sets error to null', () => {
    useFeedStore.setState({ error: 'oops' });
    useFeedStore.getState().clearError();
    expect(useFeedStore.getState().error).toBeNull();
  });

  it('reset returns to initial state', () => {
    useFeedStore.setState({ currentIndex: 3, cards: [{ activityId: 'a1' } as never] });
    useFeedStore.getState().reset();
    const state = useFeedStore.getState();
    expect(state.cards).toEqual([]);
    expect(state.currentIndex).toBe(0);
  });

  it('swipe right advances currentIndex and records to seenActivityIds', async () => {
    const card = {
      activityId: 'a1',
      sessionId: 's1',
      activityName: 'Pottery',
      shortBrief: 'fun',
      description: null,
      heroImageUrl: null,
      venueName: 'The Kiln',
      venueCity: 'Strongsville',
      priceMin: null,
      priceMax: null,
      isFree: false,
      startAt: '2026-06-01T14:00:00Z',
      interestedCount: 0,
      distanceMi: null,
    };
    useFeedStore.setState({ cards: [card], currentIndex: 0 });
    await useFeedStore.getState().swipe('right', card);
    const state = useFeedStore.getState();
    expect(state.currentIndex).toBe(1);
    expect(state.seenActivityIds.has('a1')).toBe(true);
  });

  it('swipe left advances currentIndex', async () => {
    const card = {
      activityId: 'a2',
      sessionId: 's2',
      activityName: 'Glass',
      shortBrief: 'cool',
      description: null,
      heroImageUrl: null,
      venueName: 'Cleveland Glass Studio',
      venueCity: 'Tremont',
      priceMin: 25,
      priceMax: 35,
      isFree: false,
      startAt: '2026-06-02T10:00:00Z',
      interestedCount: 4,
      distanceMi: 8.2,
    };
    useFeedStore.setState({ cards: [card], currentIndex: 0 });
    await useFeedStore.getState().swipe('left', card);
    expect(useFeedStore.getState().currentIndex).toBe(1);
  });
});
