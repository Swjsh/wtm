import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { useAuthStore } from '@/stores/auth.store';
import { INTEREST_TAGS } from '@wtm/shared';
import { colors, spacing, radius } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'InterestTags'>;

// Display labels. Brand voice: "Pick a handful of things that sound like you."
const TAG_LABELS: Record<string, string> = {
  hiking: 'Hiking',
  art: 'Art',
  food: 'Food',
  drinks: 'Drinks',
  music: 'Live music',
  fitness: 'Fitness',
  crafts: 'Crafts',
  games: 'Games',
  learning: 'Learning',
  water: 'Water',
  animals: 'Animals',
  photography: 'Photography',
  books: 'Books',
  film: 'Film',
  comedy: 'Comedy',
  sports: 'Sports',
  dance: 'Dance',
  cooking_at_home: 'Cooking',
  board_games: 'Board games',
  outdoor_adventure: 'Outside',
  history: 'History',
  science: 'Science',
  theater: 'Theater',
  yoga_meditation: 'Yoga / Pilates',
  volunteering: 'Volunteering',
};

export function InterestTagsScreen({ navigation }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const { saveInterestTags, loading, error } = useAuthStore();

  const toggle = (tag: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) {
        next.delete(tag);
      } else {
        next.add(tag);
      }
      return next;
    });
  };

  const canContinue = selected.size >= 3;

  const handleNext = async () => {
    await saveInterestTags(Array.from(selected));
    navigation.navigate('Bio');
  };

  return (
    <View style={styles.container} testID="interest-tags-screen">
      <View style={styles.header}>
        <Text style={styles.headline}>Pick a handful of things that sound like you.</Text>
        <Text style={styles.subtext}>You can change them later.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.tags} showsVerticalScrollIndicator={false}>
        {INTEREST_TAGS.map((tag) => (
          <Pressable
            key={tag}
            onPress={() => toggle(tag)}
            style={[styles.tag, selected.has(tag) && styles.tagSelected]}
            testID={`tag-${tag}`}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected.has(tag) }}
          >
            <Text style={[styles.tagLabel, selected.has(tag) && styles.tagLabelSelected]}>
              {TAG_LABELS[tag] ?? tag}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {error ? (
        <Text style={styles.errorText}>
          That didn't go through. Probably us, not you. Try again in a sec.
        </Text>
      ) : null}

      <View style={styles.footer}>
        {selected.size < 3 && (
          <Text style={styles.hintText}>Pick at least {3 - selected.size} more.</Text>
        )}
        <WtmButton
          label="Next"
          onPress={handleNext}
          loading={loading}
          disabled={!canContinue}
          testID="next-button"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  headline: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 30,
  },
  subtext: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  tag: {
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.15)',
    backgroundColor: colors.surfaceBase,
  },
  tagSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  tagLabel: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  tagLabelSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  footer: {
    gap: spacing.sm,
  },
  hintText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
  },
});
