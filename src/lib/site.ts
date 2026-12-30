// Single source: /site.config.js (override with the VITE_SITE_URL build variable).
import { SITE_URL as CONFIG_SITE_URL } from '../../site.config.js'

export const SITE_URL: string = CONFIG_SITE_URL
export const SITE_HOST: string = SITE_URL.replace(/^https:\/\//, '')

export function templeUrl(templeId: string): string {
  return `${SITE_URL}/?temple=${encodeURIComponent(templeId)}`
}

/** Calendar feeds built with the site. A phone calendar re-reads them, so dates stay current. */
export const FEED_PATHS = {
  tirumala: '/calendar/tirumala.ics',
  all: '/calendar/all.ics',
} as const

/** Localized feed path: English at /calendar/, others at /calendar/<lang>/. */
export function feedPath(kind: keyof typeof FEED_PATHS, locale: string): string {
  return locale === 'en' ? FEED_PATHS[kind] : `/calendar/${locale}/${kind}.ics`
}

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

/** The full festival list, prerendered per language (scripts/prerender.mjs). */
export function festivalsPagePath(locale: string): string {
  return locale === 'en' ? '/festivals/' : `/${locale}/festivals/`
}

/** One all-day calendar file per festival, written at build time. */
export function festivalIcsPath(festivalId: string, locale: string): string {
  return locale === 'en' ? `/calendar/festivals/${festivalId}.ics` : `/calendar/${locale}/festivals/${festivalId}.ics`
}
