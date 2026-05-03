import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/theme/tokens';

// S2.1 — Activity feed. Full implementation follows 06_screen_specs.md.
export function FeedScreen() {
  return (
    <View style={styles.container} testID="feed-screen">
      <Text style={styles.placeholder}>Tap things you'd actually do. Don't overthink it.</Text>
      <Text style={styles.sub}>Activity feed — coming in next session.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  placeholder: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  sub: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
