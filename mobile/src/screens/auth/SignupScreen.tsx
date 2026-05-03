import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';
import { WtmButton } from '@/components/WtmButton';
import { useAuthStore } from '@/stores/auth.store';
import { colors, spacing, radius } from '@/theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export function SignupScreen({ navigation: _navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignIn, setIsSignIn] = useState(false);

  const { signUpWithEmail, signInWithEmail, loading, error, clearError } = useAuthStore();

  const handleSubmit = async () => {
    clearError();
    if (isSignIn) {
      await signInWithEmail(email, password);
    } else {
      await signUpWithEmail(email, password);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      testID="signup-screen"
    >
      <View style={styles.content}>
        <Text style={styles.headline}>{isSignIn ? 'Welcome back.' : 'Let's set you up.'}</Text>

        {/* Phone + Google sign-in are deferred. Comment them in once credentials land. */}
        {/* <WtmButton label="Continue with phone" variant="ghost" disabled /> */}
        {/* <WtmButton label="Sign in with Google" variant="ghost" disabled /> */}

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            testID="email-input"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete={isSignIn ? 'current-password' : 'new-password'}
            testID="password-input"
          />
        </View>

        {error ? (
          <Text style={styles.errorText} testID="error-text">
            {error.includes('Invalid') || error.includes('credentials')
              ? 'That didn't go through. Probably us, not you. Try again in a sec.'
              : error}
          </Text>
        ) : null}

        <WtmButton
          label={isSignIn ? 'Sign in' : 'Create account'}
          onPress={handleSubmit}
          loading={loading}
          disabled={!email || !password}
          testID="submit-button"
        />

        <WtmButton
          label={isSignIn ? 'New here? Create an account' : 'Already have an account? Sign in'}
          variant="ghost"
          onPress={() => {
            clearError();
            setIsSignIn((v) => !v);
          }}
          testID="toggle-mode-button"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: 80,
    paddingBottom: spacing.xxl,
  },
  content: {
    flex: 1,
    gap: spacing.md,
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  form: {
    gap: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceBase,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    lineHeight: 20,
  },
});
