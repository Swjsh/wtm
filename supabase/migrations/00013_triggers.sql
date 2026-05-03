-- 00013_triggers.sql
-- updated_at triggers, group recompute triggers, soft-delete trigger.
-- Source: design/2026-05-03_data_model.md.
-- Revision: recompute_group_size now updates max_min_group_size instead of all_opt_in.

-- ============================================================================
-- Generic updated_at trigger
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_settings_updated_at
  BEFORE UPDATE ON settings_per_user
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_venues_updated_at
  BEFORE UPDATE ON venues
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_activities_updated_at
  BEFORE UPDATE ON activities
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_sessions_updated_at
  BEFORE UPDATE ON sessions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_an_pairings_updated_at
  BEFORE UPDATE ON adventure_night_pairings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_session_interests_updated_at
  BEFORE UPDATE ON session_interests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_event_interests_updated_at
  BEFORE UPDATE ON event_interests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_groups_updated_at
  BEFORE UPDATE ON groups
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================================
-- groups.size + groups.max_min_group_size recompute on group_members change
-- ============================================================================
CREATE OR REPLACE FUNCTION public.recompute_group_size() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  affected_group uuid;
BEGIN
  affected_group := COALESCE(NEW.group_id, OLD.group_id);

  UPDATE groups
  SET
    size = (
      SELECT count(*)::smallint
      FROM group_members gm
      WHERE gm.group_id = affected_group AND gm.left_at IS NULL
    ),
    -- max_min_group_size is the lock floor: group locks when size >= this value.
    max_min_group_size = COALESCE((
      SELECT MAX(u.min_group_size)::smallint
      FROM group_members gm
      JOIN users u ON u.id = gm.user_id
      WHERE gm.group_id = affected_group AND gm.left_at IS NULL
    ), 4),
    updated_at = now()
  WHERE id = affected_group;

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_recompute_group_size
  AFTER INSERT OR UPDATE OR DELETE ON group_members
  FOR EACH ROW EXECUTE FUNCTION recompute_group_size();

-- ============================================================================
-- Soft-delete user → set hard_delete_after = deleted_at + 30 days, status = 'deleted'
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_hard_delete_after() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
    NEW.hard_delete_after := NEW.deleted_at + interval '30 days';
    NEW.status := 'deleted';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_hard_delete_after
  BEFORE UPDATE OF deleted_at ON users
  FOR EACH ROW EXECUTE FUNCTION set_hard_delete_after();

-- ============================================================================
-- Auto-create settings_per_user row when a new user row is inserted.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_default_settings() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO settings_per_user (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_create_settings
  AFTER INSERT ON users
  FOR EACH ROW EXECUTE FUNCTION create_default_settings();
