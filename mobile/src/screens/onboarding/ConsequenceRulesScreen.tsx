import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { useAuthStore } from '@/stores/auth.store';
import { colors, spacing, radius } from '@/theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ConsequenceRules'>;

// S1.8b: Consequence-model rules. Required, not skippable.
// "Got it" is the consent gesture — records consent_consequence_rules_at per user_flows.md.
// Brand copy verbatim from brand/2026-05-03_brand_voice.md.
export function ConsequenceRulesScreen({ navigation }: Props) {
  const { recordConsent, loading, error } = useAuthStore();

  const handleGotIt = async () => {
    await recordConsent();
    navigation.navigate('LocationPermission');
  };

  const rules = [
    'Two no-shows in a row pauses your account for a week.',
    'One confirmed report = warning. Two = ban.',
    'Free back-out up to 24 hours before the event.',
  ];

  return (
    <View style={styles.container} testID="consequence-rules-screen">
      <View style={styles.content}>
        <Text style={styles.headline}>Here's the deal.</Text>
        <Text style={styles.intro}>
          The app works because people show up. These are the rules.
        </Text>

        <View style={styles.rulesList}>
          {rules.map((rule, i) => (
            <View key={i} style={styles.rule} testID={`rule-${i}`}>
              <View style={styles.bullet} />
              <Text style={styles.ruleText}>{rule}</Text>
            </View>
          ))}
        </View>
      </View>

      {error ? (
        <Text style={styles.errorText}>
          That didn't go through. Probably us, not you. Try again in a sec.
        </Text>
      ) : null}

      <WtmButton
        label="Got it."
        onPress={handleGotIt}
        loading={loading}
        testID="got-it-button"
      />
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
    gap: spacing.xl,
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  intro: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  rulesList: {
    gap: spacing.md,
    backgroundColor: colors.surfaceGlass,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  rule: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginTop: 9,
    flexShrink: 0,
  },
  ruleText: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
  },
});
