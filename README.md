# What's The Move (wtm)

Activity-first social app for Cleveland metro suburbs. Pre-MVP.

Concept doc and project bible live in the parent project folder, not in this repo.
This repo is the codebase only — the canonical product / brand / design / venue documents
are tracked separately by J.

## Monorepo layout

```
mobile/    React Native (Expo managed, TypeScript). The user-facing app.
admin/     Next.js + Supabase admin web for J. Venue / session / flag CRUD. (Week 2.)
supabase/  Supabase CLI project — schema migrations, RLS policies, edge functions, seed data.
shared/    Cross-package TypeScript types and constants.
```

## Getting started

```bash
# Node 20+ recommended (see .nvmrc).
npm install

# Copy env template and fill in keys.
cp .env.example .env

# Mobile dev (requires Expo dev client for expo-glass-effect — see mobile/README.md).
npm run start --workspace=mobile

# Supabase migrations — push to the linked project.
npm run db:push
```

## Stack (locked — see design/2026-05-03_architecture_recommendation.md)

- Mobile: React Native + TypeScript via Expo (managed workflow + dev client)
- UI: gluestack-ui v3 + NativeWind/Tailwind + expo-glass-effect
- Backend: Supabase (Postgres + Auth + Realtime + Storage + Edge Functions)
- Chat: Stream Chat (PENDING — Week 2)
- Push: Expo Push
- Email: Resend (PENDING — Week 1 end)
- Admin web: Next.js + Supabase, hosted on Vercel (PENDING — Week 2)

## Conventions

- TypeScript everywhere. No `.js` files.
- Conventional commits (`feat: …`, `fix: …`, `chore: …`, etc.).
- Tests co-located as `*.test.ts(x)`.
- RLS policy on every table — default deny, explicit grants.
- No secrets in source. `.env` only.
