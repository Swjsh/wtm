-- 00012_rls_policies.sql
-- Row Level Security policies. Default deny + explicit grants per
-- design/2026-05-03_data_model.md § "RLS in one paragraph".
-- Revision: removed pair_requests/pairs policies (Pair mode deprecated).
--           Added events and event_interests policies.

-- Helper: resolve the auth.users.id to the public users.id.
CREATE OR REPLACE FUNCTION public.current_user_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM users WHERE auth_user_id = auth.uid()
$$;

-- ============================================================================
-- users
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_select_own ON users
  FOR SELECT USING (auth_user_id = auth.uid());

CREATE POLICY users_insert_self ON users
  FOR INSERT WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY users_update_own ON users
  FOR UPDATE USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

-- DELETE denied at RLS level — only Edge Functions (service role) may delete.
GRANT SELECT ON user_public_view TO authenticated;

-- ============================================================================
-- settings_per_user
-- ============================================================================
ALTER TABLE settings_per_user ENABLE ROW LEVEL SECURITY;

CREATE POLICY settings_select_own ON settings_per_user
  FOR SELECT USING (user_id = current_user_id());

CREATE POLICY settings_insert_self ON settings_per_user
  FOR INSERT WITH CHECK (user_id = current_user_id());

CREATE POLICY settings_update_own ON settings_per_user
  FOR UPDATE USING (user_id = current_user_id())
  WITH CHECK (user_id = current_user_id());

-- ============================================================================
-- user_interest_tags
-- ============================================================================
ALTER TABLE user_interest_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY tags_select_own ON user_interest_tags
  FOR SELECT USING (user_id = current_user_id());

CREATE POLICY tags_insert_own ON user_interest_tags
  FOR INSERT WITH CHECK (user_id = current_user_id());

CREATE POLICY tags_delete_own ON user_interest_tags
  FOR DELETE USING (user_id = current_user_id());

-- ============================================================================
-- venues, activities, sessions, adventure_night_pairings
-- Public read for any authenticated user; writes via admin/service role only.
-- ============================================================================
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE adventure_night_pairings ENABLE ROW LEVEL SECURITY;

CREATE POLICY venues_read_all ON venues FOR SELECT TO authenticated USING (true);
CREATE POLICY activities_read_all ON activities FOR SELECT TO authenticated USING (true);
CREATE POLICY sessions_read_all ON sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY an_pairings_read_all ON adventure_night_pairings FOR SELECT TO authenticated USING (true);

-- ============================================================================
-- swipes
-- ============================================================================
ALTER TABLE swipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY swipes_select_own ON swipes
  FOR SELECT USING (user_id = current_user_id());

CREATE POLICY swipes_insert_own ON swipes
  FOR INSERT WITH CHECK (user_id = current_user_id());

-- ============================================================================
-- session_interests
-- ============================================================================
ALTER TABLE session_interests ENABLE ROW LEVEL SECURITY;

CREATE POLICY interests_select_own ON session_interests
  FOR SELECT USING (user_id = current_user_id());

CREATE POLICY interests_insert_own ON session_interests
  FOR INSERT WITH CHECK (user_id = current_user_id());

CREATE POLICY interests_update_own ON session_interests
  FOR UPDATE USING (user_id = current_user_id())
  WITH CHECK (user_id = current_user_id());

CREATE POLICY interests_delete_own ON session_interests
  FOR DELETE USING (user_id = current_user_id());

-- ============================================================================
-- events
-- Approved events are public to authenticated; pending/rejected visible to submitter only.
-- Writes are INSERT (any auth user → pending) or UPDATE (service role only, for approval).
-- ============================================================================
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY events_select_approved ON events
  FOR SELECT TO authenticated
  USING (status = 'approved');

CREATE POLICY events_select_own_pending ON events
  FOR SELECT
  USING (
    submitted_by_user_id = current_user_id()
    AND status IN ('pending','rejected')
  );

CREATE POLICY events_insert_auth ON events
  FOR INSERT WITH CHECK (submitted_by_user_id = current_user_id());

-- ============================================================================
-- event_interests
-- ============================================================================
ALTER TABLE event_interests ENABLE ROW LEVEL SECURITY;

CREATE POLICY event_interests_select_own ON event_interests
  FOR SELECT USING (user_id = current_user_id());

CREATE POLICY event_interests_insert_own ON event_interests
  FOR INSERT WITH CHECK (user_id = current_user_id());

CREATE POLICY event_interests_update_own ON event_interests
  FOR UPDATE USING (user_id = current_user_id())
  WITH CHECK (user_id = current_user_id());

CREATE POLICY event_interests_delete_own ON event_interests
  FOR DELETE USING (user_id = current_user_id());

-- ============================================================================
-- groups
-- A user can read groups they belong to. Writes are service-role only (matching engine).
-- ============================================================================
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY groups_select_member ON groups
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = groups.id
        AND gm.user_id = current_user_id()
        AND gm.left_at IS NULL
    )
  );

-- ============================================================================
-- group_members
-- ============================================================================
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY group_members_select_co_member ON group_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members gm2
      WHERE gm2.group_id = group_members.group_id
        AND gm2.user_id = current_user_id()
        AND gm2.left_at IS NULL
    )
  );

-- ============================================================================
-- votes
-- ============================================================================
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY votes_select_member ON votes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = votes.group_id
        AND gm.user_id = current_user_id()
    )
  );

CREATE POLICY votes_insert_member ON votes
  FOR INSERT WITH CHECK (
    user_id = current_user_id()
    AND EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = votes.group_id
        AND gm.user_id = current_user_id()
        AND gm.left_at IS NULL
    )
  );

-- ============================================================================
-- ratings
-- ============================================================================
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY ratings_select_rater ON ratings
  FOR SELECT USING (rater_id = current_user_id());

CREATE POLICY ratings_insert_rater ON ratings
  FOR INSERT WITH CHECK (rater_id = current_user_id());

-- ============================================================================
-- blocks
-- ============================================================================
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY blocks_select_owner ON blocks
  FOR SELECT USING (blocker_id = current_user_id());

CREATE POLICY blocks_insert_owner ON blocks
  FOR INSERT WITH CHECK (blocker_id = current_user_id());

CREATE POLICY blocks_delete_owner ON blocks
  FOR DELETE USING (blocker_id = current_user_id());

-- ============================================================================
-- flags
-- ============================================================================
ALTER TABLE flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY flags_insert_reporter ON flags
  FOR INSERT WITH CHECK (reporter_id = current_user_id());

CREATE POLICY flags_select_reporter ON flags
  FOR SELECT USING (reporter_id = current_user_id());

-- ============================================================================
-- notifications_log
-- ============================================================================
ALTER TABLE notifications_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY notifications_select_own ON notifications_log
  FOR SELECT USING (user_id = current_user_id());

-- ============================================================================
-- messages metadata
-- ============================================================================
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY messages_select_in_context ON messages
  FOR SELECT USING (
    sender_user_id = current_user_id()
    OR (
      context_kind = 'group'
      AND EXISTS (
        SELECT 1 FROM group_members gm
        WHERE gm.group_id = messages.context_id AND gm.user_id = current_user_id()
      )
    )
  );

-- ============================================================================
-- chat_channel_state
-- ============================================================================
ALTER TABLE chat_channel_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY chat_state_select_own ON chat_channel_state
  FOR SELECT USING (user_id = current_user_id());

CREATE POLICY chat_state_update_own ON chat_channel_state
  FOR UPDATE USING (user_id = current_user_id())
  WITH CHECK (user_id = current_user_id());
