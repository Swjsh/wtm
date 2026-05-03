import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ThemeWrapper, useTheme } from '../ThemeWrapper';
import { colors } from '../tokens';

function ThemeConsumer() {
  const theme = useTheme();
  return (
    <Text testID="primary-color">{theme.colors.primary}</Text>
  );
}

describe('ThemeWrapper', () => {
  it('renders children', () => {
    render(
      <ThemeWrapper testWithoutTexture>
        <Text testID="child">hello</Text>
      </ThemeWrapper>,
    );
    expect(screen.getByTestId('child')).toBeTruthy();
  });

  it('provides theme tokens to consumers', () => {
    render(
      <ThemeWrapper testWithoutTexture>
        <ThemeConsumer />
      </ThemeWrapper>,
    );
    expect(screen.getByTestId('primary-color').props.children).toBe(colors.primary);
  });

  it('throws outside of ThemeWrapper', () => {
    // Suppress error boundary output in test logs.
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ThemeConsumer />)).toThrow('useTheme must be used inside ThemeWrapper');
    spy.mockRestore();
  });

  it('primary color is the locked olive value', () => {
    expect(colors.primary).toBe('#556B2F');
  });
});
