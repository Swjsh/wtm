import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/theme/tokens';

// S5.1 — Groups tab. Full implementation follows 06_screen_specs.md.
export function GroupsScreen() {
  return (
    <View style={styles.container} testID="groups-screen">
      <Text style={styles.placeholder}>Your locked groups.</Text>
      <Text style={styles.sub}>Groups — coming in next session.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  placeholder: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, textAlign: 'center' },
  sub: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});
