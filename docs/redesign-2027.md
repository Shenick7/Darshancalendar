# Project Divine Experience 2027: Sanctum redesign

Branch `feat/sanctum`. Preview: https://feat-sanctum.darshanslot.pages.dev

## Design system
- **Palette:** Sacred Ivory #FAF7EF, Divine Gold #C6A15B, Midnight Indigo #111C30, Temple Maroon #792F39, Tulsi Green #355E4B (src/styles/tokens.css).
- **Themes:** Divine Dawn (light) and Sacred Midnight (dark). Follows the phone's setting; the sun/moon button overrides it and is remembered (`darshan-theme`). Static guide and festival pages follow the same choice.
- **Type:** Cormorant Garamond for headings, Mukta for reading, with Noto fallbacks for Tamil, Telugu, Devanagari, Kannada and Bengali. Both free (Google Fonts).
- **Tokens:** spacing, radii, type scale, shadows and motion (150 to 300 ms, transform and opacity only; all motion off under reduced motion).
- **Art:** our own drawn dawn scene and temple sketches. No photos, no deity images.

## What changed
- Home is simple: search, six popular temples, next openings, My temples. Everything else lives inside each temple.
- Four screens: Home, Explore (all temples with Jyotirlinga and Char Dham filters), Calendar (every opening across all temples, upcoming / week / month, export), My Yatra (saved temples, journal, sacred collections). No points or leaderboards.
- Temple page: tabs Overview, Guide, Booking, Visit, Festivals. Guide tab shows the official-source pilgrim guide, loaded per temple (about 4 KB gzip each, only when opened). A sticky bar keeps "Book on <official domain>" one tap away.
- Honest dates: a countdown shows only when the trust itself has published the date and time. Otherwise the date shows with "date not yet confirmed by the trust". Labels read Officially confirmed, Expected not confirmed, Reported, Announcement pending. Share text and share images follow the same rule.
- Temple bell: a short bell over a drone, made in the browser with Web Audio. Plays only on a tap, stops when the page closes. No audio file, nothing copied.

## Accessibility (measured or checked)
- Text contrast, worked out from the tokens (WCAG AA needs 4.5): Dawn ink on ivory 15.9, muted on paper 6.6, maroon on paper 9.1, gold-ink on paper 5.9, button text 16.4; Midnight ink 14.7, muted 8.2. Gold is used for lines and fills only.
- Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home, End). Guide links move focus to the section heading. Touch targets 44 px or more. Status always has text and an icon, never colour alone.
- **Not run:** axe and Lighthouse. This workspace cannot download a browser, and the free PageSpeed API was over its daily limit. Run PageSpeed Insights on the preview before merging.

## Performance (measured)
| | main | Sanctum |
|---|---|---|
| App JS (gzip) | 148.7 KB | 150.4 KB |
| App CSS (gzip) | 9.5 KB | 12.9 KB |
| Guide text | in static pages only | +about 4 KB per temple, on demand |
Web fonts add two families (display=swap, so text shows at once).

## Regression checklist
- 289 unit tests pass, lint and typecheck clean, production build and prerender (23 temples x 7 languages) OK.
- Checked on the phone preview: home, Tirumala sheet light and dark, Guide tab, sticky booking bar, tab row on one line; desktop home and a static guide page.
- Kept: all routes and canonical URLs, sitemap, official links, push reminders and their KV (untouched), calendar feeds, daily data check, legacy redirects.
- Known gap: tests/e2e/smoke.mjs still looks for the old home sections and needs updating; it is not run in CI.

## Limitations
- No temple photos: the workspace cannot reach Wikimedia Commons. Licensed photos (with credit) can be added later.
- The bell is not a chant. A real chant per temple needs the owner's own recordings or public-domain ones.
- Gujarati is not offered yet; new labels in the six regional languages have not been checked by a native speaker.
- The handover note SITES-ON-CLOUDFLARE.md was not reachable; the repo's own Cloudflare settings were used.

## Cost impact
No new paid service, API, font, image or database. Still static on Cloudflare Pages free. Note: the repo still has the Vercel GitHub app, which posts preview checks; turning that off is a setting for the owner.

## Rollback
Each merge can be undone with `git revert -m 1 <merge commit>` on main; Cloudflare redeploys main by itself. A Cloudflare Pages rollback to the previous deployment also works.
