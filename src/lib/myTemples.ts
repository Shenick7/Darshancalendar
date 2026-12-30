import type { Festival } from '../data/festivals'
import type { Temple, UpcomingQuota } from '../types'
import { upcomingFestivals } from './festivals'
import { rushAlert } from './festivalRush'
import { upcomingForTemple } from './quota'

/** localStorage keys. `darshan-favourites` is the list the ☆ Save buttons already use. */
export const FAVOURITES_KEY = 'darshan-favourites'
export const RECENT_KEY = 'darshan-recent'
export const RECENT_MAX = 4
/** How far ahead "My temples" looks for a festival worth mentioning. */
export const FESTIVAL_LOOKAHEAD_DAYS = 60

export function readIdList(raw: string | null, knownIds: readonly string[]): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const out: string[] = []
    for (const value of parsed) {
      if (typeof value === 'string' && knownIds.includes(value) && !out.includes(value)) out.push(value)
    }
    return out
  } catch {
    return []
  }
}

/** Newest first, no repeats, at most `max`. */
export function pushRecent(list: readonly string[], id: string, max = RECENT_MAX): string[] {
  return [id, ...list.filter((item) => item !== id)].slice(0, max)
}

export interface TempleDigest {
  temple: Temple
  /** The next dated opening for this temple, if one is on the calendar. */
  nextQuota?: UpcomingQuota
  /** The next festival here within the look-ahead window. */
  festival?: Festival
  /** A confirmed or reported festival within 30 days that will make the temple very crowded. */
  rush?: Festival
}

export function templeDigest(temple: Temple, now: Date): TempleDigest {
  const nextQuota = upcomingForTemple(temple, now).find((quota) => quota.kind === 'expected-quota')
  const festival = upcomingFestivals(now, { templeId: temple.id, days: FESTIVAL_LOOKAHEAD_DAYS })[0]
  const rush = rushAlert(temple.id, now) ?? undefined
  return { temple, nextQuota, festival, rush }
}

/** Saved temples first in the order saved; the soonest dated opening does not reorder them (people pick their own order). */
export function myTempleDigests(temples: readonly Temple[], favourites: readonly string[], now: Date): TempleDigest[] {
  return favourites
    .map((id) => temples.find((temple) => temple.id === id))
    .filter((temple): temple is Temple => temple !== undefined)
    .map((temple) => templeDigest(temple, now))
}
