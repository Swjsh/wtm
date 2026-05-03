-- 00011_seed_pairings.sql
-- Seed adventure_night_pairings from venues/2026-05-03_adventure_night_pairings.md.
--
-- The AN pairings doc lists 17+ pairs, but most second stops (Humble Wine Bar, Forage,
-- The Local Bar, Johnny J's, Don's Pomeroy, Square 22, etc.) are restaurants/bars NOT
-- in the venue CSV. Only pairings where BOTH venues are in `venues` can be seeded
-- without schema changes (FK constraint on second_venue_id).
--
-- See code/notes_for_other_agents.md — App Designer needs to either expand the venue
-- CSV with second-stop bars/restaurants, or modify the AN pairings schema to allow
-- text-only second-stop entries. Until then, J adds remaining pairings via admin web.

INSERT INTO adventure_night_pairings (first_venue_id, second_venue_id, pairing_notes, pair_compatible)
SELECT
  (SELECT id FROM venues WHERE external_id = 'glass_001'),
  (SELECT id FROM venues WHERE external_id = 'arcade_002'),
  'Pair A: ~5 min walk, same Ohio City neighborhood. Glassblowing → vintage arcade. 16-Bit is 21+ after 8pm; daytime sessions are all-ages safe.',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM adventure_night_pairings
  WHERE first_venue_id = (SELECT id FROM venues WHERE external_id = 'glass_001')
    AND second_venue_id = (SELECT id FROM venues WHERE external_id = 'arcade_002')
);

INSERT INTO adventure_night_pairings (first_venue_id, second_venue_id, pairing_notes, pair_compatible)
SELECT
  (SELECT id FROM venues WHERE external_id = 'pottery_004'),
  (SELECT id FROM venues WHERE external_id = 'arcade_003'),
  'Pair I: ~8 min drive. Pottery → D&B Westlake. Both accessible and non-intimidating. Good first-time-user AN.',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM adventure_night_pairings
  WHERE first_venue_id = (SELECT id FROM venues WHERE external_id = 'pottery_004')
    AND second_venue_id = (SELECT id FROM venues WHERE external_id = 'arcade_003')
);

INSERT INTO adventure_night_pairings (first_venue_id, second_venue_id, pairing_notes, pair_compatible)
SELECT
  (SELECT id FROM venues WHERE external_id = 'museum_001'),
  (SELECT id FROM venues WHERE external_id = 'arcade_002'),
  'Pair L: ~10 min drive. CMA → 16-Bit Ohio City. Tonal whiplash (serious art → retro arcade) is the appeal. 21+ after 8pm at 16-Bit.',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM adventure_night_pairings
  WHERE first_venue_id = (SELECT id FROM venues WHERE external_id = 'museum_001')
    AND second_venue_id = (SELECT id FROM venues WHERE external_id = 'arcade_002')
);

INSERT INTO adventure_night_pairings (first_venue_id, second_venue_id, pairing_notes, pair_compatible)
SELECT
  (SELECT id FROM venues WHERE external_id = 'park_003'),
  (SELECT id FROM venues WHERE external_id = 'arcade_003'),
  'Pair T: very short drive. Bradley Woods → D&B Westlake. Woods walk to D&B is funny contrast but works for casual groups. Free first stop.',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM adventure_night_pairings
  WHERE first_venue_id = (SELECT id FROM venues WHERE external_id = 'park_003')
    AND second_venue_id = (SELECT id FROM venues WHERE external_id = 'arcade_003')
);

-- Also seed glass_001 → craft_001 (Cleveland Candle) — both Ohio City, both in CSV,
-- not explicitly in the pairings doc but craft_001's notes flag "natural second stop
-- for any Ohio City activity."
INSERT INTO adventure_night_pairings (first_venue_id, second_venue_id, pairing_notes, pair_compatible)
SELECT
  (SELECT id FROM venues WHERE external_id = 'glass_001'),
  (SELECT id FROM venues WHERE external_id = 'craft_001'),
  'Ohio City same-neighborhood pairing: Glass Bubble Project → Cleveland Candle Company. ~2 min walk. Both hands-on craft surfaces. Pair-compatible.',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM adventure_night_pairings
  WHERE first_venue_id = (SELECT id FROM venues WHERE external_id = 'glass_001')
    AND second_venue_id = (SELECT id FROM venues WHERE external_id = 'craft_001')
);

INSERT INTO adventure_night_pairings (first_venue_id, second_venue_id, pairing_notes, pair_compatible)
SELECT
  (SELECT id FROM venues WHERE external_id = 'cooking_001'),
  (SELECT id FROM venues WHERE external_id = 'taproom_001'),
  'Cooking class → Tapster Lakewood self-pour taps. ~10 min drive. Conversation from cooking class carries directly into shared tasting flight.',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM adventure_night_pairings
  WHERE first_venue_id = (SELECT id FROM venues WHERE external_id = 'cooking_001')
    AND second_venue_id = (SELECT id FROM venues WHERE external_id = 'taproom_001')
);
