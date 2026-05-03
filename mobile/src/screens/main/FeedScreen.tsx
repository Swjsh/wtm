import { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFeedStore, formatPrice } from '@/stores/feed.store';
import { WtmButton } from '@/components/WtmButton';
import { colors, radius, spacing } from '@/theme/tokens';
import type { FeedCard } from '@/lib/types';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatInterested(count: number): string {
  if (count === 0) return 'Be the first';
  if (count < 10) return `A few others interested`;
  return `${count} others interested`;
}

interface ActivityCardProps {
  card: FeedCard;
  onInterested: () => void;
  onDismiss: () => void;
}

function ActivityCard({ card, onInterested, onDismiss }: ActivityCardProps) {
  const priceLabel = formatPrice(card.priceMin, card.priceMax, card.isFree);

  return (
    <View style={styles.card} testID="activity-card">
      {card.heroImageUrl ? (
        <Image
          source={{ uri: card.heroImageUrl }}
          style={styles.heroImage}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.heroImage, styles.heroPlaceholder]}>
          <Text style={styles.heroPlaceholderText}>{card.venueName}</Text>
        </View>
      )}

      <View style={styles.cardBody}>
        <Text style={styles.activityName} numberOfLines={2} testID="activity-name">
          {card.activityName}
        </Text>
        <Text style={styles.venueLine} numberOfLines={1}>
          {card.venueName}{card.venueCity ? `, ${card.venueCity}` : ''}
        </Text>

        {card.description ? (
          <Text style={styles.description} numberOfLines={3}>
            {card.description}
          </Text>
        ) : (
          <Text style={styles.description} numberOfLines={2}>
            {card.shortBrief}
          </Text>
        )}

        <View style={styles.metaRow}>
          <Text style={styles.dateText}>{formatDate(card.startAt)}</Text>
          <View style={styles.chips}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{priceLabel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.interestedText} testID="interested-count">
            {formatInterested(card.interestedCount)}
          </Text>
          {card.distanceMi != null && (
            <Text style={styles.distanceText}>{card.distanceMi} mi</Text>
          )}
        </View>
      </View>

      <View style={styles.actionRow}>
        <Pressable
          style={[styles.actionBtn, styles.dismissBtn]}
          onPress={onDismiss}
          accessibilityLabel="Not for me"
          testID="dismiss-button"
        >
          <Text style={styles.dismissBtnText}>Not for me</Text>
        </Pressable>
        <Pressable
          style={[styles.actionBtn, styles.interestedBtn]}
          onPress={onInterested}
          accessibilityLabel="I'm interested"
          testID="interested-button"
        >
          <Text style={styles.interestedBtnText}>I'm interested</Text>
        </Pressable>
      </View>
    </View>
  );
}

function SkeletonCard() {
  return (
    <View style={[styles.card, styles.skeletonCard]} testID="skeleton-card">
      <View style={[styles.heroImage, styles.skeletonBlock]} />
      <View style={styles.cardBody}>
        <View style={[styles.skeletonLine, { width: '70%', height: 20, marginBottom: spacing.sm }]} />
        <View style={[styles.skeletonLine, { width: '50%', height: 14, marginBottom: spacing.md }]} />
        <View style={[styles.skeletonLine, { width: '100%', height: 12, marginBottom: 6 }]} />
        <View style={[styles.skeletonLine, { width: '90%', height: 12, marginBottom: 6 }]} />
        <View style={[styles.skeletonLine, { width: '60%', height: 12 }]} />
      </View>
    </View>
  );
}

export function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { cards, currentIndex, loading, error, fetchFeed, swipe, clearError } = useFeedStore();

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  const handleInterested = useCallback(() => {
    const card = cards[currentIndex];
    if (card) swipe('right', card);
  }, [cards, currentIndex, swipe]);

  const handleDismiss = useCallback(() => {
    const card = cards[currentIndex];
    if (card) swipe('left', card);
  }, [cards, currentIndex, swipe]);

  const currentCard = cards[currentIndex];
  const hasMore = currentIndex < cards.length;

  if (loading && cards.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]} testID="feed-screen">
        <View style={styles.header}>
          <Text style={styles.headerTitle}>What's around you</Text>
        </View>
        <SkeletonCard />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="feed-screen">
        <Text style={styles.errorText}>
          That didn't go through. Probably us, not you. Try again in a sec.
        </Text>
        <WtmButton
          label="Try again"
          onPress={() => { clearError(); fetchFeed(); }}
          testID="retry-button"
        />
      </View>
    );
  }

  if (!hasMore && !loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]} testID="feed-screen">
        <Text style={styles.emptyTitle}>Nothing around you yet.</Text>
        <Text style={styles.emptyBody}>
          We're building out Strongsville, Lakewood, North Olmsted, and the rest of the south and
          west suburbs first. More venues coming.
        </Text>
        <WtmButton
          label="Check again"
          onPress={fetchFeed}
          variant="ghost"
          testID="refresh-button"
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]} testID="feed-screen">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>What's around you</Text>
      </View>

      {currentCard && (
        <ActivityCard
          card={currentCard}
          onInterested={handleInterested}
          onDismiss={handleDismiss}
        />
      )}

      {loading && (
        <ActivityIndicator
          color={colors.primary}
          style={styles.loadingIndicator}
          testID="loading-indicator"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  card: {
    marginHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(255, 252, 246, 0.88)',
    overflow: 'hidden',
    shadowColor: '#2A2520',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  heroImage: {
    width: '100%',
    height: 200,
  },
  heroPlaceholder: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPlaceholderText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  cardBody: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  activityName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 26,
  },
  venueLine: {
    fontSize: 13,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  description: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  dateText: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  chip: {
    backgroundColor: 'rgba(85, 107, 47, 0.12)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  chipText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  interestedText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  distanceText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    paddingTop: 0,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  dismissBtn: {
    backgroundColor: 'rgba(122, 111, 98, 0.12)',
  },
  dismissBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  interestedBtn: {
    backgroundColor: colors.primary,
  },
  interestedBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    lineHeight: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  loadingIndicator: {
    marginTop: spacing.lg,
  },
  skeletonCard: {
    backgroundColor: 'rgba(255, 252, 246, 0.5)',
  },
  skeletonBlock: {
    backgroundColor: '#E8E0D5',
  },
  skeletonLine: {
    backgroundColor: '#E8E0D5',
    borderRadius: radius.sm,
  },
});
