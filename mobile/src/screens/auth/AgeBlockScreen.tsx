import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/theme/tokens';

// S1.99: Hard-block for users who enter age < 18. Dead-end — no retry per user_flows.md.
export function AgeBlockScreen() {
  return (
    <View style={styles.container} testID="age-block-screen">
      <Text style={styles.headline}>You need to be 18 to use What's The Move.</Text>
      <Text style={styles.body}>This app is for adults only.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  headline: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
