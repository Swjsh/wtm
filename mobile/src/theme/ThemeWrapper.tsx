/**
 * ThemeWrapper — the FIRST UI primitive. Every screen mounts inside this.
 *
 * Spec: design/2026-05-03_visual_identity_and_ui_stack.md § "Implementation pattern".
 * - Wood-grain `<ImageBackground>` as full-bleed root surface.
 * - `expo-glass-effect` defaults for glassmorphism child surfaces.
 * - Theme token context (light mode only at MVP).
 *
 * Wood texture: assets/textures/wood-light-oak.placeholder.png — placeholder PNG until
 * J supplies the final asset (see TODO note in the asset folder).
 */

import { createContext, useContext, type ReactNode } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors, glass, radius, spacing } from './tokens';

type ThemeContextValue = {
  colors: typeof colors;
  radius: typeof radius;
  spacing: typeof spacing;
  glass: typeof glass;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeWrapper');
  }
  return ctx;
};

type Props = {
  children: ReactNode;
  /** When true, skips the wood-grain background. Used in tests so layout assertions
   *  don't depend on bundling an asset. */
  testWithoutTexture?: boolean;
};

export function ThemeWrapper({ children, testWithoutTexture = false }: Props): JSX.Element {
  const value: ThemeContextValue = { colors, radius, spacing, glass };

  const inner = (
    <SafeAreaProvider>
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    </SafeAreaProvider>
  );

  if (testWithoutTexture) {
    return (
      <View style={[styles.root, { backgroundColor: colors.surfaceBase }]}>{inner}</View>
    );
  }

  return (
    <ImageBackground
      source={require('../../assets/textures/wood-light-oak.placeholder.png')}
      style={styles.root}
      imageStyle={styles.texture}
      resizeMode="repeat"
      accessibilityIgnoresInvertColors
    >
      {inner}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surfaceBase,
  },
  texture: {
    opacity: 0.6,
  },
});
