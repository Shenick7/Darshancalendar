import type { Temple, UpcomingQuota } from '../types'
import { buildQuotaBundleIcs } from './ics'
import { proseTemplate, type Locale } from '../i18n'
import { formatIstDateTime } from './ist'
import { nextOpening } from './quota'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Every dated ("expected") opening from `from` up to `horizonDays` ahead, for a calendar feed.
 * Daily "check the portal" rules are left out: they are not openings.
 */
export function feedQuotas(temples: Temple[], from: Date, horizonDays = 186): UpcomingQuota[] {
  const until = from.getTime() + horizonDays * DAY_MS
  const items: UpcomingQuota[] = []
  for (const temple of temples) {
    for (const rule of temple.quotas) {
      if (rule.status !== 'expected' || rule.cadence.kind === 'daily') continue
      let cursor = from
      for (let guard = 0; guard < 400; guard += 1) {
        const next = nextOpening(rule, cursor)
        const at = next.opensAt.getTime()
        if (at <= cursor.getTime() || at > until) break
        items.push({
          kind: 'expected-quota',
          ruleId: rule.id,
          templeId: temple.id,
          templeName: temple.shortName,
          title: rule.title,
          detail: rule.detail,
          officialUrl: temple.officialUrl,
          officialDomain: temple.officialDomain,
          opensAt: next.opensAt,
          opensAtIstLabel: formatIstDateTime(next.opensAt),
          forLabel: next.forLabel,
          msUntil: at - from.getTime(),
          source: rule.source,
          sourceKind: rule.sourceKind,
          sourceUrl: rule.sourceUrl,
        })
        if (rule.cadence.kind === 'fixed') break
        cursor = new Date(at + 60 * 1000)
      }
    }
  }
  return items.sort((a, b) => a.opensAt.getTime() - b.opensAt.getTime())
}

export function feedIcs(temples: Temple[], name: string, from: Date, locale: Locale = 'en'): string {
  return buildQuotaBundleIcs(feedQuotas(temples, from), from, {
    name,
    description: proseTemplate(locale, 'feedDescription', {}, 'Expected darshan and seva quota openings in IST from Darshan Slot. The temple trust confirms each date; book only on the official site.'),
  }, locale)
}
