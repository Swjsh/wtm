/**
 * Mirror of the Postgres enums declared in supabase/migrations/00001_enums.sql.
 * Keep in sync with the SQL.
 */

export const VENUE_CATEGORIES = [
  'pottery',
  'glass',
  'paint_sip',
  'axe_throwing',
  'cooking',
  'museum',
  'yoga_pilates',
  'arcade_bar',
  'escape_room',
  'outdoor_meetup',
  'bowling',
  'taproom',
  'craft_workshop',
  'coffee_shop',
  'dog_park',
  'farmers_market',
  'entertainment_golf',
  'sport_meetup',
] as const;
export type VenueCategory = (typeof VENUE_CATEGORIES)[number];

export const BOOKING_TYPES = ['advance_required', 'walk_in', 'drop_in', 'free_meetup'] as const;
export type BookingType = (typeof BOOKING_TYPES)[number];

export const AD_NIGHT_ROLES = ['first_stop', 'second_stop', 'both', 'none'] as const;
export type AdNightRole = (typeof AD_NIGHT_ROLES)[number];

export const MVP_PRIORITIES = ['high', 'medium', 'low'] as const;
export type MvpPriority = (typeof MVP_PRIORITIES)[number];

export const USER_STATUSES = ['active', 'paused', 'deleted'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const GROUP_STATUSES = ['candidate', 'locked', 'cancelled', 'completed'] as const;
export type GroupStatus = (typeof GROUP_STATUSES)[number];

export const SESSION_STATUSES = ['open', 'closed', 'cancelled'] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const FLAG_CATEGORIES = ['no_show', 'uncomfortable', 'off_vibe', 'other'] as const;
export type FlagCategory = (typeof FLAG_CATEGORIES)[number];

export const RATING_VALUES = ['group_again', 'dont_group_again'] as const;
export type RatingValue = (typeof RATING_VALUES)[number];
