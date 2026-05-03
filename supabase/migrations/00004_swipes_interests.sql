-- 00004_swipes_interests.sql
-- swipes (append-only swipe log) + session_interests (user × session intent).
-- Source: design/2026-05-03_data_model.md.

CREATE TABLE swipes (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_id  uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  direction    text NOT NULL CHECK (direction IN ('right','left')),
  mode         mode_kind NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_swipes_user_mode_created ON swipes(user_id, mode, created_at);
CREATE INDEX idx_swipes_activity_dir ON swipes(activity_id, direction);

CREATE TABLE session_interests (
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id   uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  activity_id  uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  mode         mode_kind NOT NULL,
  status       text NOT NULL DEFAULT 'open' CHECK (status IN ('open','cancelled','matched')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, session_id)
);

-- Hot-path index for the matching cron's main query.
CREATE INDEX idx_session_interests_matching
  ON session_interests(session_id, mode, status, created_at);
CREATE INDEX idx_session_interests_user ON session_interests(user_id, status);
