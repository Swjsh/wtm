-- 00002_users.sql
-- users, user_public_view, settings_per_user, user_interest_tags.
-- Source: design/2026-05-03_data_model.md § Entities.
-- Revision: removed opt_in_to_small, pair_mode_enabled, pair_age_min, pair_age_max.
--           Added no_show_streak, paused_until per consequence model (CLAUDE.md 2026-05-03).
--           Added consent_consequence_rules_at per user_flows.md S1.8b audit requirement.
--           Fixed settings_per_user: removed push_pair_request, added push_event_group_locked
--           and chat_auto_mute_after_quiet_days per chat-persistence decision.

CREATE TABLE users (
  id                              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id                    uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name                      text NOT NULL,
  age                             smallint NOT NULL CHECK (age >= 18),
  age_band                        text GENERATED ALWAYS AS (
    CASE
      WHEN age <= 22 THEN '18-22'
      WHEN age <= 27 THEN '23-27'
      WHEN age <= 32 THEN '28-32'
      WHEN age <= 37 THEN '33-37'
      WHEN age <= 42 THEN '38-42'
      WHEN age <= 49 THEN '43-49'
      ELSE '50+'
    END
  ) STORED,
  bio                             text CHECK (char_length(bio) <= 280),
  photo_url                       text,
  photo_uploaded_at               timestamptz,
  has_dog                         boolean NOT NULL DEFAULT false,
  home_zip                        text NOT NULL,
  status                          user_status NOT NULL DEFAULT 'active',
  reliability_score               smallint NOT NULL DEFAULT 100 CHECK (reliability_score BETWEEN 0 AND 200),
  -- Onboarding slider: range 2-6, default 4 (matches user_flows.md S1.8).
  min_group_size                  smallint NOT NULL DEFAULT 4 CHECK (min_group_size BETWEEN 2 AND 6),
  -- Consequence model columns (CLAUDE.md 2026-05-03):
  no_show_streak                  smallint NOT NULL DEFAULT 0,
  paused_until                    timestamptz,
  -- Consent audit for S1.8b; required, set when user taps "Got it" on rules screen.
  consent_consequence_rules_at    timestamptz,
  created_at                      timestamptz NOT NULL DEFAULT now(),
  updated_at                      timestamptz NOT NULL DEFAULT now(),
  deleted_at                      timestamptz,
  hard_delete_after               timestamptz
);

CREATE INDEX idx_users_home_zip ON users(home_zip);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_status_paused ON users(status, paused_until) WHERE status = 'active';
CREATE INDEX idx_users_min_group_size ON users(min_group_size);
CREATE INDEX idx_users_deleted_cleanup ON users(deleted_at, hard_delete_after) WHERE deleted_at IS NOT NULL;

-- View exposing only columns other users may read. RLS on the underlying table applies.
CREATE VIEW user_public_view AS
SELECT id, first_name, age_band, bio, photo_url, has_dog, reliability_score
FROM users
WHERE status = 'active' AND deleted_at IS NULL;

-- Per-user notification + behavior settings.
CREATE TABLE settings_per_user (
  user_id                         uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  push_group_locked               boolean NOT NULL DEFAULT true,
  push_member_joined              boolean NOT NULL DEFAULT true,
  push_reminder_24h               boolean NOT NULL DEFAULT true,
  push_reminder_2h                boolean NOT NULL DEFAULT true,
  push_an_vote                    boolean NOT NULL DEFAULT true,
  push_post_event_rating          boolean NOT NULL DEFAULT true,
  push_event_group_locked         boolean NOT NULL DEFAULT true,
  push_weekly_digest              boolean NOT NULL DEFAULT false,
  email_marketing                 boolean NOT NULL DEFAULT false,
  -- Chat auto-mute: channels mute after this many quiet days. Default 7 per CLAUDE.md.
  chat_auto_mute_after_quiet_days smallint NOT NULL DEFAULT 7,
  created_at                      timestamptz NOT NULL DEFAULT now(),
  updated_at                      timestamptz NOT NULL DEFAULT now()
);

-- Many-to-many user × interest tag. Tag list fixed at 25 entries — shared/src/constants/interestTags.ts.
CREATE TABLE user_interest_tags (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tag        text NOT NULL CHECK (tag IN (
    'hiking','art','food','drinks','music','fitness','crafts','games','learning',
    'water','animals','photography','books','film','comedy','sports','dance',
    'cooking_at_home','board_games','outdoor_adventure','history','science',
    'theater','yoga_meditation','volunteering'
  )),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, tag)
);

CREATE INDEX idx_user_interest_tags_tag ON user_interest_tags(tag);
