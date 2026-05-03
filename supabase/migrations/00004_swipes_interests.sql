-- 00004_swipes_interests.sql
-- swipes (append-only swipe log) + session_interests (user × session intent).
-- Source: design/2026-05-03_data_model.md.
-- Revision: removed `mode mode_kind` — mode_kind enum dropped per CLAUDE.md 2026-05-03
--           (single unified feed; group size drives pairing, not a separate mode).

CREATE TABLE swipes (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_id  uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  direction    text NOT NULL CHECK (direction IN ('right','left')),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_swipes_user_created ON swipes(user_id, created_at);
CREATE INDEX idx_swipes_activity_dir ON swipes(activity_id, direction);

CREATE TABLE session_interests (
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id   uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  activity_id  uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  status       text NOT NULL DEFAULT 'open' CHECK (status IN ('open','cancelled','matched')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, session_id)
);

-- Hot-path index for the matching cron's main query.
CREATE INDEX idx_session_interests_matching
  ON session_interests(session_id, status, created_at);
CREATE INDEX idx_session_interests_user ON session_interests(user_id, status);
