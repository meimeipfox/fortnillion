# Fortnillion

A daily Fortnite guessing game. You get 7 prompts a day ("Name a Fortnite vehicle"…), and the rarer your answer, the more points it scores.

> Independent fan project. Not affiliated with or endorsed by Epic Games.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173  (add ?day=2027-01-05 to test other days in dev)
npm test         # core logic tests
npm run build    # production build → dist/
```

## Deploy (Cloudflare Workers)

Connected via Cloudflare's Git integration; deploy command `npx wrangler deploy`.
`wrangler.jsonc` runs `npm run build`, serves `dist/`, and falls back to `index.html`
so deep links like `/leaderboard` work.

## Ads (AdSense)

Ads are off until these **Build variables** are set in Cloudflare (Settings → Build → Variables), then redeploy:

| Variable | Value |
|---|---|
| `VITE_ADSENSE_CLIENT` | `ca-pub-…` from AdSense |
| `VITE_ADSENSE_SLOT_INLINE` | id of a responsive display ad unit |
| `VITE_ADSENSE_SLOT_RAIL` | optional: vertical unit for desktop side rails (≥1536px) |
| `VITE_CONTACT_EMAIL` | public contact address shown on the privacy page |

- `/ads.txt` is generated automatically from `VITE_ADSENSE_CLIENT`.
- Slots: home (between sections), results (below loot), side rails on wide screens. **Never on the play screen next to the input** (accidental-click policy).
- In AdSense → Privacy & messaging, enable the **European regulations** consent message (required for EEA/UK).
- Privacy policy, terms, FAQ and the Epic Games disclaimer are at `/about`.

## Architecture

```
src/
  config.js            ← tweak here: rarity tiers/points, launch date, feature flags
  data/
    questions.js       question bank (19 prompts, grouped so similar ones never share a day)
    answers.js         ~600 accepted answers with aliases, tags, popularity weights
  lib/                 pure logic, no React (can run server-side as-is)
    daily.js           UTC day keys, challenge numbers, reset countdown
    challenge.js       seeded daily pick of 7 questions (identical for everyone)
    normalize.js       case/punctuation/accent-insensitive matching + typo distance
    validation.js      alias + typo-tolerant matching, duplicate prevention
    scoring.js         rarity → points, share text
    stats.js           streaks, averages, rarity counts
    simulate.js        SAMPLE community answers (deterministic)
  services/            async data layer, the only part that changes for Supabase
    storage.js         localStorage adapter
    game.js            per-day state, results, history
    community.js       "how others answered" (simulated for now)
    leaderboard.js     daily/weekly/all-time (local + optional demo players)
    player.js          local profile / display name
  pages/               Home, Play, Results, Leaderboard, Stats, About (privacy/terms/FAQ)
  components/          header, modals, badges, AdSlot
  components/art/      original SVG artwork: island scene, category icons, chests
  ads.js               ad network config (AdSense; swap here for Playwire etc.)
supabase/schema.sql    planned backend schema (not applied)
```

## What's real vs. sample

| Feature | Status |
|---|---|
| Daily challenge (same 7 questions worldwide, UTC reset) | ✅ Fully functional |
| Answer validation (aliases, case, typos, duplicates), skip and return | ✅ Fully functional |
| Your answers, streaks, history, calendar, stats | ✅ Functional, stored in localStorage on this device |
| Share grid | ✅ Functional |
| **Answer rarity / community breakdown** | ⚠️ **Simulated** from popularity weights in `answers.js` (labelled in the UI) |
| **Daily rank, demo players on leaderboards** | ⚠️ **Sample data**, only when `SAMPLE_DATA` is on (default in dev, **off in production builds**). Badged "Demo players · not real". With it off, leaderboards show only your own scores. |
| Accounts, cross-device sync, global leaderboards | ❌ Not built: see `supabase/schema.sql` |

## Next steps for online play

1. Supabase auth + `profiles`.
2. Edge Function `submit-answers`: re-validates with `lib/validation.js`, stores rows in `submissions`. **Never trust client scores.**
3. Swap `services/community.js` to read `answer_counts`, and `services/leaderboard.js` to read `daily_scores`.
4. Scheduled function at 00:00 UTC to finalise `daily_scores`.
5. Set `HIDE_RARITY_UNTIL_DAY_END = true` in `config.js` if you want rarity hidden until reset (prevents early players leaking which answers are rare).
