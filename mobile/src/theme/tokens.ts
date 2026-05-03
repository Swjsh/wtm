/**
 * Theme tokens. Source of truth: design/2026-05-03_visual_identity_and_ui_stack.md.
 * Mirrored in tailwind.config.js — keep both in sync.
 */

export const colors = {
  primary: '#556B2F',
  primarySoft: '#7A8F58',
  primaryDark: '#3F5021',
  surfaceBase: '#FAF7F2',
  surfaceGlass: 'rgba(255, 252, 246, 0.72)',
  textPrimary: '#2A2520',
  textSecondary: '#7A6F62',
  accentWarm: '#C4663E',
  error: '#B14A38',
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const glass = {
  // expo-glass-effect defaults shared across cards / sheets.
  intensity: 60,
  tint: 'light' as const,
} as const;
