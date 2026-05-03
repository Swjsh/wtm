-- 00003_venues.sql
-- venues, activities, sessions, adventure_night_pairings.
-- Source: design/2026-05-03_data_model.md.

CREATE TABLE venues (
  id                   uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id          text UNIQUE NOT NULL,
  name                 text NOT NULL,
  category             venue_category NOT NULL,
  address              text NOT NULL,
  city                 text NOT NULL,
  zip                  text NOT NULL,
  lat                  numeric(9,6),
  lng                  numeric(9,6),
  phone                text,
  website              text,
  email                text,
  booking_url          text,
  booking_type         booking_type NOT NULL,
  typical_session_hrs  numeric(3,1) NOT NULL,
  price_min            numeric(7,2),
  price_max            numeric(7,2),
  is_free              boolean GENERATED ALWAYS AS (price_min IS NULL AND price_max IS NULL) STORED,
  min_group            smallint NOT NULL DEFAULT 1,
  max_group            smallint,
  min_age              smallint NOT NULL DEFAULT 18,
  alcohol_served       boolean NOT NULL DEFAULT false,
  weekday_avail        boolean NOT NULL DEFAULT true,
  weekend_avail        boolean NOT NULL DEFAULT true,
  ad_night_role        ad_night_role NOT NULL DEFAULT 'none',
  mvp_priority         mvp_priority NOT NULL DEFAULT 'medium',
  supports_group_mode  boolean NOT NULL DEFAULT true,
  supports_pair_mode   boolean NOT NULL DEFAULT false,
  notes                text,
  status               text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','closed')),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_venues_category ON venues(category);
CREATE INDEX idx_venues_city ON venues(city);
CREATE INDEX idx_venues_mode_support ON venues(supports_group_mode, supports_pair_mode);

-- A specific bookable thing at a venue. Most venues have one; some (The Kiln) have multiple.
CREATE TABLE activities (
  id                   uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  venue_id             uuid NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  name                 text NOT NULL,
  short_brief          text NOT NULL CHECK (char_length(short_brief) <= 80),
  description          text,
  hero_image_url       text,
  typical_session_hrs  numeric(3,1),
  price_min            numeric(7,2),
  price_max            numeric(7,2),
  is_free              boolean GENERATED ALWAYS AS (price_min IS NULL AND price_max IS NULL) STORED,
  supports_group_mode  boolean,
  supports_pair_mode   boolean,
  status               text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','closed')),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_activities_venue_id ON activities(venue_id);
CREATE INDEX idx_activities_status ON activities(status);
CREATE INDEX idx_activities_mode_support ON activities(supports_group_mode, supports_pair_mode);

-- Specific time-slots. Drop-in venues may have virtual sessions generated on-demand.
CREATE TABLE sessions (
  id                uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id       uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  start_at          timestamptz NOT NULL,
  expected_end_at   timestamptz NOT NULL,
  lock_deadline     timestamptz NOT NULL,
  notify_deadline   timestamptz NOT NULL,
  capacity          smallint,
  is_virtual        boolean NOT NULL DEFAULT false,
  status            session_status NOT NULL DEFAULT 'open',
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_sessions_activity_start ON sessions(activity_id, start_at);
CREATE INDEX idx_sessions_status_start ON sessions(status, start_at);

CREATE TABLE adventure_night_pairings (
  id                uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_venue_id    uuid NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  second_venue_id   uuid NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  pairing_notes     text,
  pair_compatible   boolean NOT NULL DEFAULT false,
  status            text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused')),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (first_venue_id, second_venue_id),
  CHECK (first_venue_id <> second_venue_id)
);

CREATE INDEX idx_an_pairings_first ON adventure_night_pairings(first_venue_id);
CREATE INDEX idx_an_pairings_first_pair ON adventure_night_pairings(first_venue_id, pair_compatible);
