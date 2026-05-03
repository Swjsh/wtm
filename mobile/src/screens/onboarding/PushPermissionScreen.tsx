import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { colors, spacing } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'PushPermission'>;

// S1.10: push notification permission.
// Deny path: email becomes only channel — show warning per user_flows.md.
// Expo Push wires in once EAS project ID is set.
export function PushPermissionScreen({ navigation: _navigation }: Props) {
  const handleAllow = () => {
    // TODO: call Expo.getExpoPushTokenAsync + save to user record.
    // Navigation to main tabs is handled by RootNavigator when profile.consent_consequence_rules_at is set.
  };

  const handleDeny = () => {
    // RootNavigator will redirect to Main once profile loads (consent is already set).
  };

  return (
    <View style={styles.container} testID="push-permission-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>We'll only ping you when your group forms.</Text>
        <Text style={styles.body}>
          That's it. No daily digests, no marketing. Just the important stuff.
        </Text>
        <Text style={styles.warning} testID="deny-warning">
          If you skip this, email becomes the only way we can reach you.
        </Text>
      </View>

      <View style={styles.actions}>
        <WtmButton
          label="Turn on notifications"
          onPress={handleAllow}
          testID="allow-button"
        />
        <WtmButton
          label="Skip"
          variant="ghost"
          onPress={handleDeny}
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
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 32,
  },
  body: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  warning: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  actions: {
    gap: spacing.sm,
  },
});
