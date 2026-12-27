import type { Temple } from '../types'

/**
 * The darshan journal: which temples a pilgrim has visited, kept only in this browser.
 * Stored as { templeId: 'YYYY-MM-DD' }.
 */
export const JOURNAL_KEY = 'darshan-journal'

export type Journal = Record<string, string>

/** Jyotirlinga temples that have their own entry on the site. Kedarnath shares an entry with Badrinath, so it is not counted. */
export const JYOTIRLINGA_IDS = ['somnath', 'srisailam', 'mahakal', 'omkareshwar', 'kashi', 'rameswaram'] as const

/** Reads stored JSON safely: unknown temples, bad dates and anything else are dropped. */
export function parseJournal(raw: string | null, temples: Array<Pick<Temple, 'id'>>): Journal {
  if (!raw) return {}
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return {}
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const known = new Set(temples.map((temple) => temple.id))
  const out: Journal = {}
  for (const [id, date] of Object.entries(value as Record<string, unknown>)) {
    if (known.has(id) && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) out[id] = date
  }
  return out
}

export function toggleVisit(journal: Journal, templeId: string, today: string): Journal {
  const next = { ...journal }
  if (next[templeId]) delete next[templeId]
  else next[templeId] = today
  return next
}

export function journalSummary(journal: Journal, temples: Array<Pick<Temple, 'id'>>) {
  const visited = temples.filter((temple) => journal[temple.id])
  const jyotirlingas = JYOTIRLINGA_IDS.filter((id) => journal[id]).length
  return { visited: visited.length, total: temples.length, jyotirlingas, jyotirlingaTotal: JYOTIRLINGA_IDS.length }
}

/** Visited temples, most recent first, for the share picture. */
export function visitedInOrder<T extends Pick<Temple, 'id'>>(journal: Journal, temples: T[]): Array<{ temple: T; date: string }> {
  return temples
    .filter((temple) => journal[temple.id])
    .map((temple) => ({ temple, date: journal[temple.id] }))
    .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
}
