# Darshan Slot

A free, ₹0 independent India temple darshan quota calendar. DarshanSlot is not a government or temple-trust platform and does not sell tickets; booking happens only on the official portal linked for each temple.

Darshan Slot helps families see when official online darshan and seva quotas open in IST, which days are calmer, what dress code and ID rules apply, and which verified trust or government portal to use.

## What it includes

- Curated notes for 20 major pilgrimage temples, with Tirumala / TTD as the flagship
- Live IST clock and upcoming quota countdowns
- One-click `.ics` reminders with a 15-minute pre-alarm
- Monthly crowd and best-day planner
- Verified official domain badges and a fake-site check
- Devotee checklist and WhatsApp / X share

## Run locally

```bash
npm install
npm run dev
```

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
CHROME_PATH=/path/to/chrome npm run test:e2e   # browser checks against dist/
```

Quota dates can shift around festivals. Dates marked "Expected" follow recent official notices or reports and await each trust's official announcement; the linked official portal is always the final authority.

## Prerendered temple pages

`npm run build` runs `scripts/prerender.mjs` after Vite: it generates a static SPA shell per temple at `/temple/<id>` with unique title, description, canonical and Open Graph tags plus a no-JS fallback, a `/temples/` index, `sitemap.xml`, a no-JS home fallback and the service-worker precache list, all from `src/data/temples.ts`. Legacy `/?temple=<id>` links still open the planner. No extra dependencies, no server, still ₹0 static hosting. Audit and rationale: `docs/audit-2026-12-26.md`.

Darshan Slot — A Shenick Jain Product

Data sources and how to update a date: [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).
