# supabase/

Schema migrations, RLS policies, edge functions, and seed data for the Supabase
project `bdkrgkjjdishiyxyqvrp` (J's MVP project, project ref locked 2026-05-03).

## Local commands

The Supabase CLI is installed as a dev dependency at the repo root. Use it via npx
(or the root-level `npm run` aliases):

```bash
# Link this folder to the live project (one-time per machine).
npx supabase login
npx supabase link --project-ref bdkrgkjjdishiyxyqvrp

# Push pending migrations.
npm run db:push

# Diff the live DB against the migrations folder.
npm run db:diff

# Reset the local Postgres (Docker required) and replay all migrations.
npm run db:reset
```

## Migration order

Numbered sequentially. Source: `design/2026-05-03_data_model.md` § Migration order.

```
00001_enums.sql                 — Postgres enums
00002_users.sql                 — users + user_public_view + settings_per_user + user_interest_tags
00003_venues.sql                — venues + activities + sessions + adventure_night_pairings
00004_swipes_interests.sql      — swipes + session_interests
00005_groups.sql                — groups + group_members + votes
00006_pairs.sql                 — pair_requests + pairs (per data_model.md current state — Designer is revising in parallel)
00007_moderation.sql            — ratings + blocks + flags
00008_notifications.sql         — notifications_log
00009_messages_metadata.sql     — Stream message metadata mirror
00010_seed_venues.sql           — seed from venues/2026-05-03_cleveland_suburbs_venues.csv
00011_seed_pairings.sql         — seed from venues/2026-05-03_adventure_night_pairings.md
00012_rls_policies.sql          — RLS for every table (default deny + explicit grants)
00013_triggers.sql              — updated_at + group.size + reliability recompute triggers
```

## Notes

- Pair-mode tables (00006) match the current `data_model.md` spec but CLAUDE.md
  (2026-05-03) supersedes Pair mode with single-feed `min_group_size`. Designer is
  revising the spec in parallel; we'll absorb deltas in a follow-up migration.
- `users.min_group_size` is added in 00002 as the canonical onboarding-slider field
  (CLAUDE.md 2026-05-03). The `pair_mode_enabled` column is preserved for spec
  compatibility but the mobile app will not read or write it.
