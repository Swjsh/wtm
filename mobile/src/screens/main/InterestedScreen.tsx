import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/theme/tokens';

// S3.1 — Interested list. Full implementation follows 06_screen_specs.md.
export function InterestedScreen() {
  return (
    <View style={styles.container} testID="interested-screen">
      <Text style={styles.placeholder}>Activities you've said yes to.</Text>
      <Text style={styles.sub}>Interested list — coming in next session.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  placeholder: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, textAlign: 'center' },
  sub: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});
