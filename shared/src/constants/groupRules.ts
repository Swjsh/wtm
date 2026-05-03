/**
 * Group-formation invariants. Sourced from CLAUDE.md "What's been decided" (2026-05-03).
 * These are the canonical numbers the matching engine, onboarding, and feed UI all read.
 */

export const GROUP_SIZE_HARD_CAP = 6;

// Onboarding slider: starts at 3, can be lowered to 2. Settings allows widening up to 6.
export const MIN_GROUP_SIZE_ONBOARDING_DEFAULT = 3;
export const MIN_GROUP_SIZE_FLOOR = 2;
export const MIN_GROUP_SIZE_CEILING = 6;

// Behavioral consequences (CLAUDE.md, locked 2026-05-03).
export const NO_SHOWS_BEFORE_PAUSE = 2;
export const ACCOUNT_PAUSE_DAYS = 7;
export const REPORTS_BEFORE_WARNING = 1;
export const REPORTS_BEFORE_BAN = 2;

// Chat / notification lifecycle (CLAUDE.md, locked 2026-05-03).
export const CHAT_AUTO_MUTE_QUIET_DAYS = 7;
