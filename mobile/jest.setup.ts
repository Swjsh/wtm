// @testing-library/jest-native is deprecated in RNTL v12.4+; matchers are built-in.
// Keep the import as a no-op for backward compat until we fully drop the package.
// import '@testing-library/jest-native/extend-expect';

// Mock react-native-reanimated (requires native worklets engine; not available in jest).
jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock'),
);

// Use the official react-native-safe-area-context jest mock so SafeAreaProvider
// renders its children correctly without a native layer.
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Mock expo-secure-store so auth tests don't hit the native layer.
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(() => Promise.resolve(null)),
  setItemAsync: jest.fn(() => Promise.resolve()),
  deleteItemAsync: jest.fn(() => Promise.resolve()),
}));

// Mock react-native-url-polyfill (no-op in test env).
jest.mock('react-native-url-polyfill/auto', () => {});

// Mock expo-constants used by Supabase.
jest.mock('expo-constants', () => ({
  expoConfig: { extra: {} },
  manifest: {},
}));

// Silence the harmless "act()" warning from React Navigation during tests.
const originalError = console.error;
beforeAll(() => {
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('act(')) return;
    originalError(...args);
  };
});
afterAll(() => {
  console.error = originalError;
});
