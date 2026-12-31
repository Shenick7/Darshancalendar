# Cloudflare Pages

DarshanSlot is a static Vite build (`npm run build` → `dist/`). This note is the Pages setup for the free plan. Vercel stays the live host until the owner approves the switch. Do not change the Vercel project as part of this prep.

## Pages project settings

Create a Cloudflare Pages project with Git integration (not Direct Upload — Direct Upload cannot switch to Git later):

| Setting | Value |
|---|---|
| Project name | `darshanslot` (site will be `https://darshanslot.pages.dev`) |
| Production branch | `main` |
| Framework preset | None / Vite |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Environment variable | `NODE_VERSION` = `26` |
| Optional environment variable | `VITE_SITE_URL` — https origin with no path. Default in `site.config.js` is `https://darshanslot.pages.dev`. |

`public/_headers` and `public/_redirects` are copied into `dist/` by Vite. `_headers` carries every `vercel.json` header rule, including the exact Content-Security-Policy. `_redirects` has comments only: the four `vercel.json` redirects are host-based on `darshancalendar.vercel.app` and stay on Vercel.

Local check of the same files:

```bash
npm run build
npx wrangler pages dev dist
```

## Daily rebuild hook

`.github/workflows/daily-rebuild.yml` still POSTs `VERCEL_DEPLOY_HOOK` when that secret is set. After the Pages project exists, create a deploy hook for branch `main` and store the URL as the GitHub Actions secret `CF_PAGES_DEPLOY_HOOK`. If the secret is unset, the Cloudflare step logs a skip and exits 0.

## Custom domain later

1. Add the domain on the Pages project (Custom domains).
2. Set `VITE_SITE_URL` to that origin, for example `https://darshan.example`.
3. Redeploy so canonicals, sitemap, Open Graph tags, share links, `robots.txt` and the service-worker fallback all pick up the new address.

Until then, leave `VITE_SITE_URL` unset on Pages so the default `https://darshanslot.pages.dev` is used.

If this branch is merged while Vercel is still production, set `VITE_SITE_URL=https://darshanslot.vercel.app` on the **Vercel** project first. Otherwise the Vercel build will publish Pages URLs in canonicals and share links.

## One-step rollback to Vercel

Vercel is unchanged by this pull request. If Pages has not been made the public address, there is nothing to roll back.

If `main` has already been switched to Pages URLs: revert that merge on GitHub (open the merged pull request → **Revert** → merge). `site.config.js` is the only place the public address lives, so the revert restores `https://darshanslot.vercel.app` and Vercel redeploys `main`. If later commits depend on the file, set `DEFAULT_SITE_URL` in `site.config.js` back to `'https://darshanslot.vercel.app'` instead.

If a Vercel redirect from `darshanslot.vercel.app` to Pages was added, remove that redirect as well.

This rollback needs Vercel to still be serving the project. Do not pause or delete the Vercel project until the owner is sure Pages is the home.

The push-alert Worker (`worker/darshancalendar-push.js`) is out of scope here. The deployed Worker differs from the repo copy and is handled separately. It must allow the Pages origin before push reminders work on the new host.

## Live figures function (`functions/`)

`functions/api/live/tirumala.ts` is a Cloudflare Pages Function, deployed by Pages from the same
Git build (no separate Worker, no settings, no secrets). It reads TTD's token counter on
tirumala.org and TTD's daily bulletin on news.tirumala.org, and answers `/api/live/tirumala` as JSON.
Answers are cached at the edge for 5 minutes (1 minute when TTD cannot be read), so TTD sees a few
requests an hour from us. Free plan: Pages Functions share the Workers free allowance of 100,000
requests a day; past it, `/api/*` fails and the temple page shows links to TTD's pages instead.
The service worker never caches `/api/`.

Rollback: delete the `functions/` folder (or revert its merge) and Pages stops serving the function.
It touches no other Worker and never the push worker or its KV data.
