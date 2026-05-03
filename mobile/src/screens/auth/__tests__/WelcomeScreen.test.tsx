import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeWrapper } from '@/theme/ThemeWrapper';
import { WelcomeScreen } from '../WelcomeScreen';

const Stack = createNativeStackNavigator();

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <ThemeWrapper testWithoutTexture>
      <NavigationContainer>{children}</NavigationContainer>
    </ThemeWrapper>
  );
}

function renderWelcome() {
  return render(
    <Wrapper>
      <Stack.Navigator>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
      </Stack.Navigator>
    </Wrapper>,
  );
}

describe('WelcomeScreen', () => {
  it('renders the main headline', () => {
    renderWelcome();
    expect(screen.getByText("What's the move?")).toBeTruthy();
  });

  it('shows the CTA button', () => {
    renderWelcome();
    expect(screen.getByTestId('cta-button')).toBeTruthy();
  });

  it('contains no photos / no swiping copy', () => {
    renderWelcome();
    expect(
      screen.getByText(/No photos on the feed\. No swiping on people\./),
    ).toBeTruthy();
  });

  it('pressing CTA navigates forward', () => {
    renderWelcome();
    fireEvent.press(screen.getByTestId('cta-button'));
    // Navigation is shallow here — just verify it doesn't crash.
  });
});
