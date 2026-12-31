/**
 * GET /api/live/tirumala — Cloudflare Pages Function (free plan).
 *
 * Reads two of TTD's own pages and answers their figures as JSON, so the temple page can
 * show them without the visitor's browser contacting TTD:
 *   - the "Slotted Sarva Darshan" token counter on https://www.tirumala.org/
 *   - TTD's daily darshan bulletin on news.tirumala.org (WordPress REST)
 * Nothing is estimated or stored. Each answer is cached at Cloudflare's edge for 5 minutes,
 * so TTD's servers see at most a few requests an hour from us, however many people visit.
 * When a page cannot be read, that part is null and the site shows a link to TTD instead.
 */
import {
  parseTtdBulletinApi,
  parseTtdTokens,
  TTD_BULLETIN_API,
  TTD_HOME_URL,
  type TtdLive,
} from '../../../src/lib/live'

const CACHE_SECONDS = 300
const HEADERS = { 'User-Agent': 'DarshanSlot (reads official TTD pages)', Accept: '*/*' }

async function read(url: string): Promise<Response | null> {
  try {
    const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(8000), redirect: 'follow' })
    return response.ok ? response : null
  } catch {
    return null
  }
}

interface EdgeCache {
  match(request: Request): Promise<Response | undefined>
  put(request: Request, response: Response): Promise<void>
}

interface Context {
  request: Request
  waitUntil(promise: Promise<unknown>): void
}

export async function onRequestGet(context: Context): Promise<Response> {
  const cache = (globalThis as unknown as { caches: { default: EdgeCache } }).caches.default
  const key = new Request(new URL('/api/live/tirumala', context.request.url).toString())
  const cached = await cache.match(key)
  if (cached) return cached

  const [home, api] = await Promise.all([read(TTD_HOME_URL), read(TTD_BULLETIN_API)])
  let tokens = null
  let bulletin = null
  try {
    if (home) tokens = parseTtdTokens(await home.text())
  } catch {
    tokens = null
  }
  try {
    if (api) bulletin = parseTtdBulletinApi(await api.json())
  } catch {
    bulletin = null
  }

  const body: TtdLive = { readAt: new Date().toISOString(), tokens, bulletin }
  // A failed read is cached for 1 minute only, so a short TTD outage clears quickly.
  const seconds = tokens || bulletin ? CACHE_SECONDS : 60
  const response = new Response(JSON.stringify(body), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=60, s-maxage=${seconds}`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
  context.waitUntil(cache.put(key, response.clone()))
  return response
}
