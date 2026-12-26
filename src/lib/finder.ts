import { TEMPLES } from '../data/temples'
import { displayTempleName, type Locale } from '../i18n'
import type { Temple, UpcomingQuota } from '../types'
import { filterTemples } from './filters'

/** Temples matching what a devotee typed, in English or in the page language's script. */
export function matchTemples(query: string, locale: Locale): Temple[] {
  const needle = query.trim()
  if (!needle) return []
  const hasNativeScript = [...needle].some((ch) => (ch.codePointAt(0) ?? 0) > 127)
  const matched = hasNativeScript && locale !== 'en' ? [] : filterTemples(TEMPLES, needle, 'All')
  if (locale === 'en') return matched
  const seen = new Set(matched.map((temple) => temple.id))
  const native = TEMPLES.filter((temple) => {
    if (seen.has(temple.id)) return false
    const names = displayTempleName(locale, temple)
    return [names.short, names.name, names.place, names.deity].some((value) => value.includes(needle))
  })
  return [...matched, ...native]
}

/** The next three dated quota openings, skipping daily checks and anything already open. */
export function nextThree(quotas: UpcomingQuota[], now: Date): UpcomingQuota[] {
  return quotas.filter((quota) => quota.kind !== 'daily-check' && quota.opensAt.getTime() > now.getTime()).slice(0, 3)
}
