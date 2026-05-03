# Textures

Wood-grain background asset for `<ThemeWrapper>`.

## Current state

- `wood-light-oak.placeholder.png` — TODO. Placeholder solid-cream PNG generated at
  bundle time if missing. Replace with a real light-oak wood-grain texture before the
  first TestFlight build.

## How to swap in the real asset

1. Drop a tiling-friendly PNG named `wood-light-oak.png` here (~512×512 recommended).
2. Update `src/theme/ThemeWrapper.tsx` to require `wood-light-oak.png` instead of
   `wood-light-oak.placeholder.png`.
3. Rebuild the dev client (`expo prebuild` then run on device) — `expo-glass-effect`
   needs the dev client anyway, so the rebuild isn't extra friction.

## Placeholder generation

Until the real asset arrives, run:

```bash
npm run scaffold:texture-placeholder
```

This script creates a 32×32 cream-colored PNG so the bundle resolves. The pixel
output is intentionally trivial — it's never user-visible past the first commit.
