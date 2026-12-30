import { FESTIVALS, type Festival } from '../data/festivals'
import { festivalEnd, upcomingFestivals } from './festivals'

/**
 * The festival that will make a temple very crowded soon, if any.
 * Only dates the temple itself published (confirmed) or the press reported count:
 * a government holiday list can be a day off from the temple's own almanac, so an
 * "expected" date never triggers a crowd warning.
 */
export function rushAlert(templeId: string, now: Date, options: { days?: number; list?: Festival[] } = {}): Festival | null {
  const { days = 30, list = FESTIVALS } = options
  const soon = upcomingFestivals(now, { templeId, days, list }).filter(
    (festival) => festival.trust === 'confirmed' || festival.trust === 'reported',
  )
  return soon[0] ?? null
}

export { festivalEnd }
