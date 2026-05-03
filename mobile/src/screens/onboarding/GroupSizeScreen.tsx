import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { useAuthStore } from '@/stores/auth.store';
import { colors, spacing } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'GroupSize'>;

// S1.8: slider range 2–6, default 4. Saves to users.min_group_size.
export function GroupSizeScreen({ navigation }: Props) {
  const [groupSize, setGroupSize] = useState(4);
  const { saveGroupSize, loading, error } = useAuthStore();

  const handleNext = async () => {
    await saveGroupSize(groupSize);
    navigation.navigate('ConsequenceRules');
  };

  return (
    <View style={styles.container} testID="group-size-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>What's the smallest group you'd want to join?</Text>

        <View style={styles.sliderContainer}>
          <Text style={styles.sizeDisplay} testID="size-display">
            {groupSize}
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={2}
            maximumValue={6}
            step={1}
            value={groupSize}
            onValueChange={(v) => setGroupSize(Math.round(v))}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor="rgba(0,0,0,0.12)"
            thumbTintColor={colors.primary}
            testID="group-size-slider"
            accessibilityLabel="Minimum group size"
            accessibilityValue={{ min: 2, max: 6, now: groupSize }}
          />
          <View style={styles.labels}>
            <Text style={styles.labelText}>2</Text>
            <Text style={styles.labelText}>6</Text>
          </View>
        </View>

        <Text style={styles.hint}>
          {groupSize <= 2
            ? 'Smaller groups form faster but feel more like a date.'
            : groupSize <= 3
              ? 'Smaller groups form faster but feel more like a date; bigger groups have more cover.'
              : 'Bigger groups have more cover and form when more people are interested.'}
        </Text>
      </View>

      {error ? (
        <Text style={styles.errorText}>
          That didn't go through. Probably us, not you. Try again in a sec.
        </Text>
      ) : null}

      <WtmButton
        label="Next"
        onPress={handleNext}
        loading={loading}
        testID="next-button"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: 80,
    paddingBottom: spacing.xxl,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    gap: spacing.xl,
  },
  headline: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 32,
  },
  sliderContainer: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  sizeDisplay: {
    fontSize: 56,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: 64,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  labelText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  hint: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
  },
});
