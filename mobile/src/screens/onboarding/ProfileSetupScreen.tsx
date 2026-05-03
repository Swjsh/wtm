import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { useAuthStore } from '@/stores/auth.store';
import { colors, spacing, radius } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ProfileSetup'>;

function ageFromDOB(dob: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

export function ProfileSetupScreen({ navigation }: Props) {
  const [firstName, setFirstName] = useState('');
  const [dob, setDob] = useState<Date | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const { session, createProfile, loading, error, clearError } = useAuthStore();

  const age = dob ? ageFromDOB(dob) : null;
  const canContinue = firstName.trim().length > 0 && age !== null;

  const handleNext = async () => {
    if (!session || !canContinue || age === null) return;
    clearError();

    if (age < 18) {
      navigation.navigate('ProfileSetup'); // replace would better; navigate to AgeBlock via root
      // AgeBlock is in the Auth stack, not reachable from Onboarding — use a store flag instead.
      // Per user_flows.md S1.99 this is a dead-end. For now just block forward progress.
      return;
    }

    await createProfile({
      auth_user_id: session.user.id,
      first_name: firstName.trim(),
      age,
      home_zip: '44136', // placeholder; location permission screen sets real value
    });
    navigation.navigate('InterestTags');
  };

  return (
    <View style={styles.container} testID="profile-setup-screen">
      <Text style={styles.headline}>First, who are you?</Text>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="First name"
          placeholderTextColor={colors.textSecondary}
          value={firstName}
          onChangeText={setFirstName}
          autoCapitalize="words"
          autoComplete="given-name"
          testID="first-name-input"
        />

        <WtmButton
          label={dob ? dob.toLocaleDateString() : 'Date of birth'}
          variant="ghost"
          onPress={() => setShowPicker(true)}
          testID="dob-picker-button"
        />

        {showPicker && (
          <DateTimePicker
            value={dob ?? new Date(2000, 0, 1)}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={(_e, date) => {
              setShowPicker(Platform.OS === 'ios');
              if (date) setDob(date);
            }}
          />
        )}

        {age !== null && age < 18 && (
          <Text style={styles.errorText} testID="age-error">
            You need to be 18 or older.
          </Text>
        )}
      </View>

      {error ? (
        <Text style={styles.errorText} testID="error-text">
          That didn't go through. Probably us, not you. Try again in a sec.
        </Text>
      ) : null}

      <WtmButton
        label="Next"
        onPress={handleNext}
        loading={loading}
        disabled={!canContinue || (age !== null && age < 18)}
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
    gap: spacing.lg,
    justifyContent: 'space-between',
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  form: {
    flex: 1,
    gap: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceBase,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
  },
});
