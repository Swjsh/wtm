import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { UserProfile, CreateUserPayload } from '@/lib/types';

interface AuthState {
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

interface AuthActions {
  initialize: () => () => void;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  createProfile: (payload: CreateUserPayload) => Promise<void>;
  saveInterestTags: (tags: string[]) => Promise<void>;
  saveBio: (bio: string) => Promise<void>;
  saveGroupSize: (size: number) => Promise<void>;
  recordConsent: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
  session: null,
  profile: null,
  loading: true,
  error: null,

  initialize: () => {
    // Restore session from SecureStore and subscribe to future changes.
    supabase.auth.getSession().then(({ data: { session } }) => {
      set({ session, loading: false });
      if (session) {
        get().refreshProfile();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      set({ session });
      if (session) {
        get().refreshProfile();
      } else {
        set({ profile: null });
      }
    });

    return () => subscription.unsubscribe();
  },

  signUpWithEmail: async (email, password) => {
    set({ loading: true, error: null });
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    set({ loading: false });
  },

  signInWithEmail: async (email, password) => {
    set({ loading: true, error: null });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    set({ loading: false });
  },

  signOut: async () => {
    set({ loading: true, error: null });
    await supabase.auth.signOut();
    set({ session: null, profile: null, loading: false });
  },

  createProfile: async (payload) => {
    set({ loading: true, error: null });
    const { data, error } = await supabase
      .from('users')
      .insert(payload)
      .select()
      .single();
    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    set({ profile: data as UserProfile, loading: false });
  },

  saveInterestTags: async (tags) => {
    const { profile } = get();
    if (!profile) return;
    set({ error: null });
    // Replace current tags.
    await supabase.from('user_interest_tags').delete().eq('user_id', profile.id);
    if (tags.length === 0) return;
    const rows = tags.map((tag) => ({ user_id: profile.id, tag }));
    const { error } = await supabase.from('user_interest_tags').insert(rows);
    if (error) set({ error: error.message });
  },

  saveBio: async (bio) => {
    const { profile } = get();
    if (!profile) return;
    set({ error: null });
    const { data, error } = await supabase
      .from('users')
      .update({ bio })
      .eq('id', profile.id)
      .select()
      .single();
    if (error) {
      set({ error: error.message });
      return;
    }
    set({ profile: data as UserProfile });
  },

  saveGroupSize: async (size) => {
    const { profile } = get();
    if (!profile) return;
    set({ error: null });
    const { data, error } = await supabase
      .from('users')
      .update({ min_group_size: size })
      .eq('id', profile.id)
      .select()
      .single();
    if (error) {
      set({ error: error.message });
      return;
    }
    set({ profile: data as UserProfile });
  },

  recordConsent: async () => {
    const { profile } = get();
    if (!profile) return;
    set({ error: null });
    const { data, error } = await supabase
      .from('users')
      .update({ consent_consequence_rules_at: new Date().toISOString() })
      .eq('id', profile.id)
      .select()
      .single();
    if (error) {
      set({ error: error.message });
      return;
    }
    set({ profile: data as UserProfile });
  },

  refreshProfile: async () => {
    const { session } = get();
    if (!session) return;
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('auth_user_id', session.user.id)
      .single();
    if (error) {
      // No profile yet — user is mid-onboarding. Not an error state.
      if (error.code === 'PGRST116') {
        set({ profile: null });
        return;
      }
      set({ error: error.message });
      return;
    }
    set({ profile: data as UserProfile });
  },

  clearError: () => set({ error: null }),
}));
