-- 00001_enums.sql
-- Postgres enums used across the schema. Source: design/2026-05-03_data_model.md § Enums.
-- Revision: removed mode_kind and pair_request_state (Pair mode deprecated per CLAUDE.md 2026-05-03).
--           Added event_status. Corrected notification_event to drop pair_* and add event_* + consequence events.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Categories include the 18 in data_model.md plus extras from the venue CSV:
-- tasting, animal_farm, outdoor_water, cycling. Flagged in notes_for_other_agents.md.
CREATE TYPE venue_category AS ENUM (
  'pottery', 'glass', 'paint_sip', 'axe_throwing', 'cooking', 'museum',
  'yoga_pilates', 'arcade_bar', 'escape_room', 'outdoor_meetup', 'bowling',
  'taproom', 'craft_workshop', 'coffee_shop', 'dog_park', 'farmers_market',
  'entertainment_golf', 'sport_meetup',
  'tasting', 'animal_farm', 'outdoor_water', 'cycling', 'events_venue'
);

CREATE TYPE booking_type AS ENUM (
  'advance_required', 'walk_in', 'drop_in', 'free_meetup'
);

CREATE TYPE ad_night_role AS ENUM (
  'first_stop', 'second_stop', 'both', 'none'
);

CREATE TYPE mvp_priority AS ENUM ('high', 'medium', 'low');

CREATE TYPE user_status AS ENUM ('active', 'paused', 'deleted');

CREATE TYPE group_status AS ENUM ('candidate', 'locked', 'cancelled', 'completed');

CREATE TYPE session_status AS ENUM ('open', 'closed', 'cancelled');

CREATE TYPE flag_category AS ENUM ('no_show', 'uncomfortable', 'off_vibe', 'other');

CREATE TYPE rating_value AS ENUM ('group_again', 'dont_group_again');

CREATE TYPE event_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TYPE notification_event AS ENUM (
  'phone_otp', 'email_verify', 'welcome', 'weekly_digest',
  'group_locked', 'member_joined', 'member_left',
  'reminder_24h', 'reminder_2h', 'an_vote_requested', 'an_vote_closed',
  'post_event_rating', 'rematch_suggestion',
  'event_group_locked', 'event_approved',
  'account_paused', 'account_warning', 'account_banned',
  'account_deleted', 'data_export_ready'
);
