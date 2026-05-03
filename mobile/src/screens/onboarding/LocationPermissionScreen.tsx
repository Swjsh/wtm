import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { colors, spacing } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'LocationPermission'>;

// S1.9: location permission. Deny path degrades to manual zip entry per user_flows.md.
// expo-location wires in when screen specs (06_screen_specs.md) are finalized.
export function LocationPermissionScreen({ navigation }: Props) {
  const handleAllow = () => {
    // TODO: call expo-location requestForegroundPermissionsAsync once 06_screen_specs.md lands.
    navigation.navigate('PushPermission');
  };

  const handleDeny = () => {
    // TODO: show inline zip code input as fallback per user_flows.md S1.9 deny path.
    navigation.navigate('PushPermission');
  };

  return (
    <View style={styles.container} testID="location-permission-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>What's around you?</Text>
        <Text style={styles.body}>
          We need location to show what's around you. You can change this anytime in your
          settings.
        </Text>
      </View>

      <View style={styles.actions}>
        <WtmButton
          label="Allow location"
          onPress={handleAllow}
          testID="allow-button"
        />
        <WtmButton
          label="I'll enter my zip code"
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
