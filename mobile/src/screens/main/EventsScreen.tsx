import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/theme/tokens';

// S11.1 — Events calendar. Full implementation follows 06_screen_specs.md.
export function EventsScreen() {
  return (
    <View style={styles.container} testID="events-screen">
      <Text style={styles.placeholder}>What's happening in Cleveland.</Text>
      <Text style={styles.sub}>Events calendar — coming in next session.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  placeholder: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, textAlign: 'center' },
  sub: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});
