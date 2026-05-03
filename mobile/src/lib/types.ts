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

// Feed / activity types

export interface Venue {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string;
  lat: number | null;
  lng: number | null;
  price_min: number | null;
  price_max: number | null;
  is_free: boolean;
}

export interface Activity {
  id: string;
  venue_id: string;
  name: string;
  short_brief: string;
  description: string | null;
  hero_image_url: string | null;
  price_min: number | null;
  price_max: number | null;
  is_free: boolean;
}

export interface Session {
  id: string;
  activity_id: string;
  start_at: string;
  expected_end_at: string;
  status: string;
}

export interface FeedCard {
  activityId: string;
  sessionId: string;
  activityName: string;
  shortBrief: string;
  description: string | null;
  heroImageUrl: string | null;
  venueName: string;
  venueCity: string;
  priceMin: number | null;
  priceMax: number | null;
  isFree: boolean;
  startAt: string;
  interestedCount: number;
  distanceMi: number | null;
}

export type SwipeDirection = 'right' | 'left';

// Group types

export interface Group {
  id: string;
  session_id: string | null;
  event_id: string | null;
  status: 'candidate' | 'locked' | 'cancelled' | 'completed';
  size: number;
  max_min_group_size: number;
  stream_channel_id: string | null;
  locked_at: string | null;
  created_at: string;
}

export interface GroupMember {
  group_id: string;
  user_id: string;
  joined_at: string;
  left_at: string | null;
  no_show: boolean;
}

// Event types

export interface AppEvent {
  id: string;
  title: string;
  description: string;
  start_at: string;
  end_at: string | null;
  location_text: string;
  venue_id: string | null;
  submitted_by_user_id: string;
  status: 'pending' | 'approved' | 'rejected';
  is_weather_sensitive: boolean;
  created_at: string;
}

export interface EventInterest {
  user_id: string;
  event_id: string;
  status: string;
  created_at: string;
}
