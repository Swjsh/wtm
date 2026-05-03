// Minimal hand-written types until `supabase gen types typescript` runs after migrations apply.
// Run: npx supabase gen types typescript --project-id bdkrgkjjdishiyxyqvrp > src/lib/database.types.ts

export type UserStatus = 'active' | 'paused' | 'deleted';

export interface UserProfile {
  id: string;
  auth_user_id: string;
  first_name: string;
  age: number;
  age_band: string;
  bio: string | null;
  photo_url: string | null;
  photo_uploaded_at: string | null;
  has_dog: boolean;
  home_zip: string;
  status: UserStatus;
  reliability_score: number;
  min_group_size: number;
  no_show_streak: number;
  paused_until: string | null;
  consent_consequence_rules_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateUserPayload {
  auth_user_id: string;
  first_name: string;
  age: number;
  home_zip: string;
  min_group_size?: number;
}

export interface InterestTag {
  user_id: string;
  tag: string;
}
