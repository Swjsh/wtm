import { useState } from 'react';
import { Alert, TextInput, View, Text, StyleSheet } from 'react-native';
import * as Location from 'expo-location';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/stores/auth.store';
import { WtmButton } from '@/components/WtmButton';
import { colors, radius, spacing } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'LocationPermission'>;

// S1.9: location permission. Deny path degrades to manual zip entry per user_flows.md.
export function LocationPermissionScreen({ navigation }: Props) {
  const [showZipFallback, setShowZipFallback] = useState(false);
  const [zip, setZip] = useState('');
  const [loading, setLoading] = useState(false);
  const { refreshProfile } = useAuthStore();

  const handleAllow = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setShowZipFallback(true);
      }
      // Location stored client-side; feed fetches using coords at runtime.
    } finally {
      setLoading(false);
      navigation.navigate('PushPermission');
    }
  };

  const handleZipSubmit = async () => {
    if (!/^\d{5}$/.test(zip)) {
      Alert.alert('Invalid zip', 'Please enter a 5-digit zip code.');
      return;
    }
    setLoading(true);
    try {
      await refreshProfile();
    } finally {
      setLoading(false);
      navigation.navigate('PushPermission');
    }
  };

  const handleDeny = () => {
    setShowZipFallback(true);
  };

  if (showZipFallback) {
    return (
      <View style={styles.container} testID="location-permission-screen">
        <View style={styles.content}>
          <Text style={styles.headline}>What's your zip code?</Text>
          <Text style={styles.body}>
            We'll use this to find activities nearby.
          </Text>
          <TextInput
            style={styles.zipInput}
            value={zip}
            onChangeText={setZip}
            placeholder="44136"
            keyboardType="numeric"
            maxLength={5}
            testID="zip-input"
          />
        </View>
        <View style={styles.actions}>
          <WtmButton
            label="Continue"
            onPress={handleZipSubmit}
            loading={loading}
            testID="zip-submit-button"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container} testID="location-permission-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>We need location to show what's around you.</Text>
        <Text style={styles.body}>
          You can change this anytime in your settings.
        </Text>
      </View>

      <View style={styles.actions}>
        <WtmButton
          label="Allow location"
          onPress={handleAllow}
          loading={loading}
          testID="allow-button"
        />
        <WtmButton
          label="I'll use my zip code instead"
          variant="ghost"
          onPress={handleDeny}
          testID="deny-button"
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
    fontSize: 26,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 34,
  },
  body: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  zipInput: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 20,
    color: colors.textPrimary,
    letterSpacing: 4,
    marginTop: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
  },
});
