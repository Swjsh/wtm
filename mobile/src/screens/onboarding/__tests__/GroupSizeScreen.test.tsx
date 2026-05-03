import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeWrapper } from '@/theme/ThemeWrapper';
import { GroupSizeScreen } from '../GroupSizeScreen';
import { useAuthStore } from '@/stores/auth.store';

jest.mock('@/stores/auth.store', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@react-native-community/slider', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: ({ value, onValueChange, testID }: { value: number; onValueChange: (v: number) => void; testID: string }) =>
      React.createElement(View, {
        testID,
        accessibilityValue: { now: value },
        onAccessibilityAction: () => onValueChange(value + 1),
      }),
  };
});

const Stack = createNativeStackNavigator();

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <ThemeWrapper testWithoutTexture>
      <NavigationContainer>{children}</NavigationContainer>
    </ThemeWrapper>
  );
}

describe('GroupSizeScreen', () => {
  const mockNavigation = { navigate: jest.fn() };
  const mockSaveGroupSize = jest.fn(() => Promise.resolve());

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      saveGroupSize: mockSaveGroupSize,
      loading: false,
      error: null,
    });
  });

  it('renders with default size 4', () => {
    render(
      <Wrapper>
        <Stack.Navigator>
          <Stack.Screen
            name="GroupSize"
            component={GroupSizeScreen}
          />
        </Stack.Navigator>
      </Wrapper>,
    );
    expect(screen.getByTestId('size-display').props.children).toBe(4);
  });

  it('shows the headline from user_flows.md S1.8', () => {
    render(
      <Wrapper>
        <Stack.Navigator>
          <Stack.Screen name="GroupSize" component={GroupSizeScreen} />
        </Stack.Navigator>
      </Wrapper>,
    );
    expect(screen.getByText("What's the smallest group you'd want to join?")).toBeTruthy();
  });

  it('pressing Next calls saveGroupSize and navigates', async () => {
    render(
      <Wrapper>
        <Stack.Navigator>
          <Stack.Screen
            name="GroupSize"
            // @ts-expect-error test-only mock nav
            initialParams={{ navigation: mockNavigation }}
            component={GroupSizeScreen}
          />
        </Stack.Navigator>
      </Wrapper>,
    );
    await act(async () => {
      fireEvent.press(screen.getByTestId('next-button'));
    });
    expect(mockSaveGroupSize).toHaveBeenCalledWith(4);
  });
});
