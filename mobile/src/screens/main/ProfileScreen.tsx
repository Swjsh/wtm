import { View, Text, StyleSheet } from 'react-native';
import { WtmButton } from '@/components/WtmButton';
import { useAuthStore } from '@/stores/auth.store';
import { colors, spacing } from '@/theme/tokens';

// S10.1 — Profile screen. Full implementation follows 06_screen_specs.md.
export function ProfileScreen() {
  const { profile, signOut } = useAuthStore();

  return (
    <View style={styles.container} testID="profile-screen">
      <Text style={styles.name}>{profile?.first_name ?? 'Your profile'}</Text>
      <WtmButton
        label="Sign out"
        variant="ghost"
        onPress={signOut}
        testID="sign-out-button"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.lg },
  name: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
});
