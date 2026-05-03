-- 00007_moderation.sql
-- ratings, blocks, flags.
-- Source: design/2026-05-03_data_model.md.

CREATE TABLE ratings (
  id            uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  context_kind  text NOT NULL CHECK (context_kind IN ('group','pair')),
  context_id    uuid NOT NULL,
  rater_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ratee_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value         rating_value NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (context_id, rater_id, ratee_id),
  CHECK (rater_id <> ratee_id)
);

CREATE INDEX idx_ratings_ratee ON ratings(ratee_id);
CREATE INDEX idx_ratings_context ON ratings(context_id);

CREATE TABLE blocks (
  blocker_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  source      text NOT NULL DEFAULT 'manual'
              CHECK (source IN ('manual','rating_dont_group_again','flag_review')),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE INDEX idx_blocks_blocked ON blocks(blocked_id);

CREATE TABLE flags (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reportee_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  context_kind    text NOT NULL CHECK (context_kind IN ('group','pair','profile')),
  context_id      uuid,
  categories      flag_category[] NOT NULL,
  free_text       text CHECK (char_length(free_text) <= 200),
  reviewed_at     timestamptz,
  review_action   text CHECK (review_action IN ('no_action','warning','pause','ban')),
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_flags_reportee_reviewed ON flags(reportee_id, reviewed_at);
CREATE INDEX idx_flags_reviewed ON flags(reviewed_at);
