import { useState } from 'react';
import { Platform, View, Text, StyleSheet } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { supabase } from '@/lib/supabase';
import { WtmButton } from '@/components/WtmButton';
import { colors, spacing } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'PushPermission'>;

// S1.10: push notification permission.
// Navigation to main tabs is handled by RootNavigator once consent_consequence_rules_at is set.
export function PushPermissionScreen({ navigation: _navigation }: Props) {
  const [loading, setLoading] = useState(false);

  const handleAllow = async () => {
    setLoading(true);
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        const token = await Notifications.getExpoPushTokenAsync();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Store push token in user settings column.
          await supabase
            .from('user_settings')
            .upsert({ user_id: user.id, push_token: token.data });
        }
      }
    } catch {
      // Token registration failure is non-fatal — user can enable later from settings.
    } finally {
      setLoading(false);
      // RootNavigator transitions to Main automatically via consent_consequence_rules_at check.
    }
  };

  const handleSkip = () => {
    // RootNavigator redirects when profile.consent_consequence_rules_at is set.
  };

  return (
    <View style={styles.container} testID="push-permission-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>We'll only ping you when your group forms.</Text>
        <Text style={styles.body}>
          That's it. No daily digests, no marketing. Just the important stuff.
        </Text>
        <Text style={styles.warning} testID="deny-warning">
          {Platform.OS === 'ios'
            ? "Without notifications, you'll only hear from us by email."
            : "Without notifications, you'll only hear from us by email."}
        </Text>
      </View>

      <View style={styles.actions}>
        <WtmButton
          label="Turn on notifications"
          onPress={handleAllow}
          loading={loading}
          testID="allow-button"
        />
        <WtmButton
          label="Skip for now"
          variant="ghost"
          onPress={handleSkip}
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
