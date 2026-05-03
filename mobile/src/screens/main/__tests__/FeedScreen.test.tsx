import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import { ThemeWrapper } from '@/theme/ThemeWrapper';
import { FeedScreen } from '../FeedScreen';
import { useFeedStore } from '@/stores/feed.store';

jest.mock('@/stores/feed.store', () => ({
  useFeedStore: jest.fn(),
  formatPrice: (min: number | null, max: number | null, isFree: boolean) => {
    if (isFree) return 'Free';
    if (min != null && max != null) return `$${min}–${max}`;
    if (min != null) return `From $${min}`;
    if (max != null) return `Up to $${max}`;
    return 'Free';
  },
}));

const mockFetch = jest.fn();
const mockSwipe = jest.fn();
const mockClearError = jest.fn();

function baseState(overrides = {}) {
  return {
    cards: [],
    currentIndex: 0,
    loading: false,
    error: null,
    fetchFeed: mockFetch,
    swipe: mockSwipe,
    clearError: mockClearError,
    ...overrides,
  };
}

function sampleCard() {
  return {
    activityId: 'a1',
    sessionId: 's1',
    activityName: 'Glass fusion class',
    shortBrief: 'Work with molten glass.',
    description: 'Create your own glass piece in this beginner-friendly class.',
    heroImageUrl: null,
    venueName: 'Cleveland Glass Studio',
    venueCity: 'Tremont',
    priceMin: 35,
    priceMax: 45,
    isFree: false,
    startAt: '2026-06-07T14:00:00Z',
    interestedCount: 3,
    distanceMi: 4.2,
  };
}

function wrap(ui: React.ReactElement) {
  return render(<ThemeWrapper testWithoutTexture>{ui}</ThemeWrapper>);
}

describe('FeedScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows skeleton card while loading', () => {
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ loading: true, cards: [] }),
    );
    wrap(<FeedScreen />);
    expect(screen.getByTestId('skeleton-card')).toBeTruthy();
  });

  it('shows error state and retry button', () => {
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ error: "That didn't go through. Probably us, not you. Try again in a sec." }),
    );
    wrap(<FeedScreen />);
    expect(screen.getByText(/That didn't go through/)).toBeTruthy();
    expect(screen.getByTestId('retry-button')).toBeTruthy();
  });

  it('pressing retry clears error and refetches', () => {
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ error: 'oops' }),
    );
    wrap(<FeedScreen />);
    fireEvent.press(screen.getByTestId('retry-button'));
    expect(mockClearError).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledTimes(2); // once on mount, once on retry
  });

  it('shows empty state when no cards and not loading', () => {
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ cards: [], currentIndex: 0, loading: false }),
    );
    wrap(<FeedScreen />);
    expect(screen.getByText(/Nothing around you yet/)).toBeTruthy();
  });

  it('renders an activity card when feed has cards', () => {
    const card = sampleCard();
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ cards: [card], currentIndex: 0 }),
    );
    wrap(<FeedScreen />);
    expect(screen.getByTestId('activity-card')).toBeTruthy();
    expect(screen.getByText('Glass fusion class')).toBeTruthy();
  });

  it('pressing Interested calls swipe right', async () => {
    const card = sampleCard();
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ cards: [card], currentIndex: 0 }),
    );
    wrap(<FeedScreen />);
    await act(async () => {
      fireEvent.press(screen.getByTestId('interested-button'));
    });
    expect(mockSwipe).toHaveBeenCalledWith('right', card);
  });

  it('pressing Not for me calls swipe left', async () => {
    const card = sampleCard();
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ cards: [card], currentIndex: 0 }),
    );
    wrap(<FeedScreen />);
    await act(async () => {
      fireEvent.press(screen.getByTestId('dismiss-button'));
    });
    expect(mockSwipe).toHaveBeenCalledWith('left', card);
  });

  it('shows interested count', () => {
    const card = sampleCard();
    (useFeedStore as unknown as jest.Mock).mockReturnValue(
      baseState({ cards: [card], currentIndex: 0 }),
    );
    wrap(<FeedScreen />);
    expect(screen.getByTestId('interested-count')).toBeTruthy();
  });
});
