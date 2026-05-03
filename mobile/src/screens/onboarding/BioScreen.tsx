import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { useAuthStore } from '@/stores/auth.store';
import { colors, spacing, radius } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Bio'>;

const MAX_BIO_CHARS = 280;

export function BioScreen({ navigation }: Props) {
  const [bio, setBio] = useState('');
  const { saveBio, loading, error } = useAuthStore();

  const handleNext = async () => {
    if (bio.trim()) {
      await saveBio(bio.trim());
    }
    navigation.navigate('Photo');
  };

  return (
    <View style={styles.container} testID="bio-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>About you.</Text>
        <Text style={styles.prompt}>
          Two or three sentences about you. Not bio-app stuff — what you'd actually do on a free
          Sunday.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Write something real."
          placeholderTextColor={colors.textSecondary}
          value={bio}
          onChangeText={(t) => setBio(t.slice(0, MAX_BIO_CHARS))}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
          testID="bio-input"
        />

        <Text style={styles.charCount} testID="char-count">
          {bio.length}/{MAX_BIO_CHARS}
        </Text>

        {error ? (
          <Text style={styles.errorText}>
            That didn't go through. Probably us, not you. Try again in a sec.
          </Text>
        ) : null}
      </View>

      <View style={styles.actions}>
        <WtmButton
          label="Next"
          onPress={handleNext}
          loading={loading}
          testID="next-button"
        />
        <WtmButton
          label="Skip for now"
          variant="ghost"
          onPress={() => navigation.navigate('Photo')}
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
  prompt: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceBase,
    minHeight: 120,
  },
  charCount: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
  },
  actions: {
    gap: spacing.sm,
  },
});
