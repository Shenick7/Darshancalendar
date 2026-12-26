# Updating pilgrim counts (manual, ~2 min/day)

Only real numbers published by the temple trust / government. No estimates,
no scraping automation, no login/CAPTCHA bypass. Edit
`src/data/pilgrimCounts.ts`, run `npm test`, commit.

## Daily — Tirumala (~2 min, each morning)
1. Open https://news.tirumala.org/category/darshan/
2. Latest post: "Total pilgrims who had darshan on DD.MM.YYYY: NN,NNN" plus
   "Approx. Darshan Time for Sarvadarshanam … NN H".
3. Update the tirumala entry: value, date, sourceUrl (the post URL),
   publishedAt, waitHours, waitDate.
4. If a day is missed, stale logic relabels it "Last published count" —
   never backfill a guessed number.

## Seasonal — Sabarimala (in season, ~5 min when orders publish)
- Virtual-Q quota only from TDB decisions / Kerala High Court orders.
  Label stays "booking quota, not arrivals".
- Do NOT publish arrival counts while TDB and Minister series conflict
  (audit 26 Dec 2026). Expired quota entries can stay; they auto-hide.

## Monthly — Vaishno Devi (~2 min/month)
- https://maavaishnodevi.org/yatrastatistics — latest month row.
  Update value, date (month start), periodEnd, publishedAt.

## Everyone else
- "Official pilgrim count is not published by this temple." Add an entry
  only when the trust/government itself publishes a dated count, with the
  source URL. Festival press figures need official attribution and exact
  count-vs-estimate labelling before they qualify.
