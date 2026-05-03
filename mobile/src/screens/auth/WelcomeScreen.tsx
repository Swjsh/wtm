import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { colors, spacing } from '@/theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container} testID="welcome-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>What's the move?</Text>
        <Text style={styles.body}>
          Pottery, glass blowing, ax throwing, paint-and-sip, museum nights — pick one you'd
          actually do.
        </Text>
        <Text style={styles.body}>
          When four others want the same thing, group chat opens. Saturday comes, you go.
        </Text>
        <Text style={styles.body}>
          No photos on the feed. No swiping on people. The activity does the social work.
        </Text>
      </View>
      <View style={styles.actions}>
        <WtmButton
          label="See what's around you"
          onPress={() => navigation.navigate('Signup')}
          testID="cta-button"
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
    gap: spacing.lg,
  },
  headline: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 42,
  },
  body: {
    fontSize: 17,
    color: colors.textSecondary,
    lineHeight: 26,
  },
  actions: {
    gap: spacing.md,
  },
});
