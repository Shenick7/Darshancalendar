# Darshan Slot

A free, ₹0 India temple darshan and official quota calendar.

Darshan Slot helps families see when official online darshan and seva quotas open in IST, which days are calmer, what dress code and ID rules apply, and which verified trust or government portal to use.

Darshan Slot is an independent guide. It is not run by or affiliated with any temple trust or government body, and it never sells tickets.

## What it includes

- Curated notes for 20 major pilgrimage temples, with Tirumala / TTD as the flagship
- Live IST clock and upcoming quota countdowns
- One-click `.ics` reminders with a 15-minute pre-alarm
- Monthly crowd and best-day planner
- Verified official domain badges and a fake-site check
- Devotee checklist and WhatsApp / X share
- Quota release calendar (upcoming, next 7 days, month) with Confirmed / Expected / Reported / Awaiting labels
- Multi-temple pilgrimage planner: save on device, share by link, print
- Static, crawlable temple guides at `/temples/<id>/` and a prerendered home snapshot
- Offline copy via service worker; security headers in `vercel.json`

Data sources and how to update a date: [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).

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
npm run build      # vite build + SSR prerender of temple guides and sitemap
CHROME_PATH=/path/to/chrome npm run test:e2e   # browser checks against dist/
```

Quota dates can shift around festivals. The linked official portal is always the final authority.

Darshan Slot — A Shenick Jain Product
