-- 00006_events.sql
-- events + event_interests for the posted-events calendar surface.
-- Also adds the deferred FK and CHECK constraint from 00005_groups.sql.
-- Source: design/2026-05-03_data_model.md § events, event_interests.
--
-- NOTE: This file was originally named 00006_pairs.sql. Pair mode is DEPRECATED per
-- CLAUDE.md 2026-05-03. pair_requests and pairs tables are not implemented.
-- Single-feed min_group_size model supersedes Pair mode entirely.

CREATE TABLE events (
  id                    uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  submitted_by_user_id  uuid REFERENCES users(id) ON DELETE SET NULL,
  submitted_by_venue_id uuid REFERENCES venues(id) ON DELETE SET NULL,
  title                 text NOT NULL,
  description           text NOT NULL,
  starts_at             timestamptz NOT NULL,
  ends_at               timestamptz,
  location              text NOT NULL,
  venue_id              uuid REFERENCES venues(id) ON DELETE SET NULL,
  ticket_link           text,
  category              text NOT NULL,
  status                event_status NOT NULL DEFAULT 'pending',
  approved_at           timestamptz,
  approved_by           uuid,
  reject_reason         text,
  weather_sensitive     boolean NOT NULL DEFAULT false,
  group_threshold       smallint NOT NULL DEFAULT 4,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  -- Exactly one submitter must be set.
  CONSTRAINT events_exactly_one_submitter CHECK (
    (submitted_by_user_id IS NULL) <> (submitted_by_venue_id IS NULL)
  )
);

CREATE INDEX idx_events_status_starts_at ON events(status, starts_at);
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_weather_sensitive ON events(weather_sensitive, starts_at);
CREATE INDEX idx_events_user_submitter ON events(submitted_by_user_id);
CREATE INDEX idx_events_venue_submitter ON events(submitted_by_venue_id);

CREATE TABLE event_interests (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id   uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  status     text NOT NULL DEFAULT 'open' CHECK (status IN ('open','cancelled','matched')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, event_id)
);

CREATE INDEX idx_event_interests_matching ON event_interests(event_id, status, created_at);
CREATE INDEX idx_event_interests_user ON event_interests(user_id, status);

-- Wire up the deferred groups.event_id FK now that events exists.
ALTER TABLE groups
  ADD CONSTRAINT groups_event_id_fkey
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE;

-- Enforce exactly one context per group.
ALTER TABLE groups
  ADD CONSTRAINT groups_exactly_one_context
  CHECK ((session_id IS NULL) <> (event_id IS NULL));
