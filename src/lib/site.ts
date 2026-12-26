export const SITE_URL = 'https://darshanslot.vercel.app'

export function templePath(templeId: string): string {
  return `/temple/${encodeURIComponent(templeId)}`
}

export function templeUrl(templeId: string): string {
  return `${SITE_URL}${templePath(templeId)}`
}

/** Read a temple id from `/temple/<id>` or the legacy `/?temple=<id>` query. */
export function templeIdFromLocation(
  pathname: string,
  search: string,
  isKnown: (id: string) => boolean,
): string | null {
  const match = pathname.match(/^\/temple\/([^/]+)\/?$/)
  if (match) {
    const id = decodeURIComponent(match[1])
    if (isKnown(id)) return id
  }
  const queryId = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('temple')
  return queryId && isKnown(queryId) ? queryId : null
}

/** Canonical in-app URL: `/temple/<id>` when a sheet is open, otherwise `/`. Preserves hash and unrelated query params. */
export function templeHistoryUrl(id: string | null, currentHref: string): string {
  const url = new URL(currentHref)
  if (id) {
    url.pathname = templePath(id)
    url.searchParams.delete('temple')
  } else {
    if (/^\/temple\//.test(url.pathname)) url.pathname = '/'
    url.searchParams.delete('temple')
  }
  return `${url.pathname}${url.search}${url.hash}`
}

/** Calendar feeds built with the site. A phone calendar re-reads them, so dates stay current. */
export const FEED_PATHS = {
  tirumala: '/calendar/tirumala.ics',
  all: '/calendar/all.ics',
} as const

export function feedUrl(path: string): string {
  return `${SITE_URL}${path}`
}

/** iPhone, iPad and Mac Calendar subscribe through webcal:// links. */
export function webcalUrl(path: string): string {
  return feedUrl(path).replace(/^https:\/\//, 'webcal://')
}

/** Google Calendar's "add by URL" screen, pre-filled with the feed. */
export function googleSubscribeUrl(path: string): string {
  return `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl(path))}`
}
