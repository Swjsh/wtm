/**
 * Canonical interest tag list for onboarding S1.5 and the matching engine.
 * Source: design/2026-05-03_data_model.md § Seed data.
 * If this list changes, the DB enum in 00002_users.sql must change with it.
 */

export const INTEREST_TAGS = [
  'hiking',
  'art',
  'food',
  'drinks',
  'music',
  'fitness',
  'crafts',
  'games',
  'learning',
  'water',
  'animals',
  'photography',
  'books',
  'film',
  'comedy',
  'sports',
  'dance',
  'cooking_at_home',
  'board_games',
  'outdoor_adventure',
  'history',
  'science',
  'theater',
  'yoga_meditation',
  'volunteering',
] as const;

export type InterestTag = (typeof INTEREST_TAGS)[number];

export const MIN_INTEREST_TAGS_REQUIRED = 3;
