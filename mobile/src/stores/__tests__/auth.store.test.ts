import { renderHook, act } from '@testing-library/react-native';
import { useAuthStore } from '../auth.store';

// Mock the Supabase client so tests don't hit the network.
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(() => Promise.resolve({ data: { session: null } })),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(() => Promise.resolve({ error: null })),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
    from: jest.fn(() => ({
      insert: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      single: jest.fn(() => Promise.resolve({ data: null, error: null })),
      delete: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
    })),
  },
}));

describe('useAuthStore', () => {
  beforeEach(() => {
    // Reset store state between tests.
    useAuthStore.setState({ session: null, profile: null, loading: true, error: null });
  });

  it('initializes with loading=true, no session, no profile', () => {
    const { result } = renderHook(() => useAuthStore());
    expect(result.current.loading).toBe(true);
    expect(result.current.session).toBeNull();
    expect(result.current.profile).toBeNull();
  });

  it('clearError sets error to null', () => {
    useAuthStore.setState({ error: 'something broke' });
    const { result } = renderHook(() => useAuthStore());
    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });

  it('signOut clears session and profile', async () => {
    const mockSession = { user: { id: 'u1' } } as never;
    const mockProfile = { id: 'p1', first_name: 'Jack' } as never;
    useAuthStore.setState({ session: mockSession, profile: mockProfile, loading: false });

    const { result } = renderHook(() => useAuthStore());
    await act(async () => result.current.signOut());

    expect(result.current.session).toBeNull();
    expect(result.current.profile).toBeNull();
  });

  it('signUpWithEmail sets error on failure', async () => {
    const { supabase } = jest.requireMock('@/lib/supabase');
    supabase.auth.signUp.mockResolvedValueOnce({
      error: { message: 'Email already taken' },
    });

    const { result } = renderHook(() => useAuthStore());
    await act(async () => result.current.signUpWithEmail('x@x.com', 'pass'));

    expect(result.current.error).toBe('Email already taken');
    expect(result.current.loading).toBe(false);
  });

  it('signInWithEmail sets error on invalid credentials', async () => {
    const { supabase } = jest.requireMock('@/lib/supabase');
    supabase.auth.signInWithPassword.mockResolvedValueOnce({
      error: { message: 'Invalid login credentials' },
    });

    const { result } = renderHook(() => useAuthStore());
    await act(async () => result.current.signInWithEmail('x@x.com', 'wrong'));

    expect(result.current.error).toBe('Invalid login credentials');
    expect(result.current.loading).toBe(false);
  });
});
