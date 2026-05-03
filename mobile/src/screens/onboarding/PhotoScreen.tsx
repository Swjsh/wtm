import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { colors, spacing } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Photo'>;

// Photo is optional per user_flows.md S1.7.
// Photo upload (Supabase Storage) wires in once 06_screen_specs.md specifies the upload UX.
// For now: skip-able placeholder.
export function PhotoScreen({ navigation }: Props) {
  return (
    <View style={styles.container} testID="photo-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>Add a photo.</Text>
        <Text style={styles.body}>
          It's only shown to others after a group locks — not on the activity feed.
        </Text>
        <Text style={styles.body}>You can add one later in your profile.</Text>
      </View>

      <View style={styles.actions}>
        {/* Photo upload: wires in via expo-image-picker once screen specs land. */}
        <WtmButton
          label="Add photo (coming soon)"
          disabled
          testID="add-photo-button"
        />
        <WtmButton
          label="Skip for now"
          variant="ghost"
          onPress={() => navigation.navigate('GroupSize')}
          testID="skip-button"
        />
      </View>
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
    gap: spacing.md,
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  body: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  actions: {
    gap: spacing.sm,
  },
});
