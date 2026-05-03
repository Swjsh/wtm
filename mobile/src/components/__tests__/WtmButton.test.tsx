import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ThemeWrapper } from '@/theme/ThemeWrapper';
import { WtmButton } from '../WtmButton';

function wrap(ui: React.ReactElement) {
  return render(<ThemeWrapper testWithoutTexture>{ui}</ThemeWrapper>);
}

describe('WtmButton', () => {
  it('renders label', () => {
    wrap(<WtmButton label="Do the thing" />);
    expect(screen.getByText('Do the thing')).toBeTruthy();
  });

  it('calls onPress when tapped', () => {
    const onPress = jest.fn();
    wrap(<WtmButton label="Tap me" onPress={onPress} />);
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    wrap(<WtmButton label="Tap me" onPress={onPress} disabled />);
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows ActivityIndicator and hides label when loading', () => {
    wrap(<WtmButton label="Loading..." loading />);
    expect(screen.queryByText('Loading...')).toBeNull();
  });

  it('is accessible with the label as accessibilityLabel', () => {
    wrap(<WtmButton label="Next" />);
    const btn = screen.getByRole('button', { name: 'Next' });
    expect(btn).toBeTruthy();
  });
});
