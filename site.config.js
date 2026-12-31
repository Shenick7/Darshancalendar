// The one place the public site address lives.
//
// Default: the free Cloudflare Pages address. To build for another address
// (for example https://darshanslot.vercel.app while Vercel is still the home,
// or a custom domain later), set the build environment variable VITE_SITE_URL.
// Used by: src/lib/site.ts (share links, calendar feeds, cards), index.html
// (canonical, og:url, og:image, twitter:image, JSON-LD), scripts/prerender.mjs
// (temple guides, festivals, sitemap, hreflang, footer), public/robots.txt and
// public/sw.js (notification fallback URL).

export const DEFAULT_SITE_URL = 'https://darshanslot.pages.dev'

/** @param {Record<string, string | undefined>} [env] */
export function resolveSiteUrl(env) {
  const raw = String((env && env.VITE_SITE_URL) || '').trim()
  const url = raw || DEFAULT_SITE_URL
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(url)) {
    throw new Error(`VITE_SITE_URL must be an https origin without a path, got: ${url}`)
  }
  return url
}

// In the browser bundle, vite.config.ts replaces __SITE_URL__ with the resolved
// address. In Node (prerender, tests) it is read from the environment.
function injectedSiteUrl() {
  try {
    return typeof __SITE_URL__ === 'string' ? { VITE_SITE_URL: __SITE_URL__ } : undefined
  } catch {
    return undefined
  }
}

export const SITE_URL =
  injectedSiteUrl()?.VITE_SITE_URL || resolveSiteUrl(typeof process !== 'undefined' ? process.env : {})

/** Host shown to people, e.g. "darshanslot.pages.dev". */
export const SITE_HOST = SITE_URL.replace(/^https:\/\//, '')
