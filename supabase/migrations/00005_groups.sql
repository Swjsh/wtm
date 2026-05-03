-- 00005_groups.sql
-- groups (candidate / locked groups), group_members, votes (Adventure Night).
-- Source: design/2026-05-03_data_model.md.
-- Revision: added event_id (FK added in 00006 after events table exists),
--           replaced all_opt_in with max_min_group_size, made session_id nullable
--           to support event-based groups, removed size as stored column (computed by trigger).

CREATE TABLE groups (
  id                uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- Exactly one of session_id / event_id will be non-null.
  -- FK for event_id added via ALTER TABLE in 00006_events.sql once events table exists.
  -- CHECK constraint also added in 00006_events.sql.
  session_id        uuid REFERENCES sessions(id) ON DELETE CASCADE,
  event_id          uuid,
  status            group_status NOT NULL DEFAULT 'candidate',
  size              smallint NOT NULL DEFAULT 0,
  -- MAX of users.min_group_size across current members. Group locks when size >= this value.
  max_min_group_size smallint NOT NULL DEFAULT 4,
  stream_channel_id text,
  locked_at         timestamptz,
  cancelled_at      timestamptz,
  completed_at      timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_groups_session_status ON groups(session_id, status);
CREATE INDEX idx_groups_event_status ON groups(event_id, status);
CREATE INDEX idx_groups_status ON groups(status);

CREATE TABLE group_members (
  group_id   uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at  timestamptz NOT NULL DEFAULT now(),
  left_at    timestamptz,
  arrival_at timestamptz,
  no_show    boolean NOT NULL DEFAULT false,
  PRIMARY KEY (group_id, user_id)
);

CREATE INDEX idx_group_members_user ON group_members(user_id);
CREATE INDEX idx_group_members_active ON group_members(group_id, left_at);

CREATE TABLE votes (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id    uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value       text NOT NULL CHECK (value IN ('yes','no')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (group_id, user_id)
);

CREATE INDEX idx_votes_group_created ON votes(group_id, created_at);
