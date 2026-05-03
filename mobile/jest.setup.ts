import '@testing-library/jest-native/extend-expect';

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
