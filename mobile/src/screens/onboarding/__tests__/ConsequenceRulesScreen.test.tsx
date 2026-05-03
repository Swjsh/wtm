import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeWrapper } from '@/theme/ThemeWrapper';
import { ConsequenceRulesScreen } from '../ConsequenceRulesScreen';
import { useAuthStore } from '@/stores/auth.store';

jest.mock('@/stores/auth.store', () => ({
  useAuthStore: jest.fn(),
}));

const Stack = createNativeStackNavigator();

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <ThemeWrapper testWithoutTexture>
      <NavigationContainer>{children}</NavigationContainer>
    </ThemeWrapper>
  );
}

describe('ConsequenceRulesScreen', () => {
  const mockRecordConsent = jest.fn(() => Promise.resolve());

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      recordConsent: mockRecordConsent,
      loading: false,
      error: null,
    });
  });

  it('shows all three rules verbatim', () => {
    render(
      <Wrapper>
        <Stack.Navigator>
          <Stack.Screen name="ConsequenceRules" component={ConsequenceRulesScreen} />
        </Stack.Navigator>
      </Wrapper>,
    );
    expect(screen.getByText('Two no-shows in a row pauses your account for a week.')).toBeTruthy();
    expect(screen.getByText('One confirmed report = warning. Two = ban.')).toBeTruthy();
    expect(screen.getByText('Free back-out up to 24 hours before the event.')).toBeTruthy();
  });

  it('has a "Got it." button', () => {
    render(
      <Wrapper>
        <Stack.Navigator>
          <Stack.Screen name="ConsequenceRules" component={ConsequenceRulesScreen} />
        </Stack.Navigator>
      </Wrapper>,
    );
    expect(screen.getByTestId('got-it-button')).toBeTruthy();
  });

  it('pressing Got it calls recordConsent', async () => {
    render(
      <Wrapper>
        <Stack.Navigator>
          <Stack.Screen name="ConsequenceRules" component={ConsequenceRulesScreen} />
        </Stack.Navigator>
      </Wrapper>,
    );
    await act(async () => {
      fireEvent.press(screen.getByTestId('got-it-button'));
    });
    expect(mockRecordConsent).toHaveBeenCalledTimes(1);
  });

  it('shows error copy when store.error is set', () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      recordConsent: mockRecordConsent,
      loading: false,
      error: 'network failure',
    });
    render(
      <Wrapper>
        <Stack.Navigator>
          <Stack.Screen name="ConsequenceRules" component={ConsequenceRulesScreen} />
        </Stack.Navigator>
      </Wrapper>,
    );
    expect(
      screen.getByText("That didn't go through. Probably us, not you. Try again in a sec."),
    ).toBeTruthy();
  });
});
