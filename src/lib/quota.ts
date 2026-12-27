import type { QuotaRule, Temple, UpcomingQuota } from '../types'
import {
  addIstMonths,
  clampDay,
  formatIstDateTime,
  getIstParts,
  istWallTimeToUtc,
  monthName,
} from './ist'

function nextMonthly(
  now: Date,
  day: number,
  hour: number,
  minute: number,
): { opensAt: Date; year: number; month: number } {
  const ist = getIstParts(now)
  const thisMonthDay = clampDay(ist.year, ist.month, day)
  let candidate = istWallTimeToUtc(ist.year, ist.month, thisMonthDay, hour, minute)
  let year = ist.year
  let month = ist.month
  if (candidate.getTime() <= now.getTime()) {
    const next = addIstMonths(ist.year, ist.month, 1)
    year = next.year
    month = next.month
    candidate = istWallTimeToUtc(year, month, clampDay(year, month, day), hour, minute)
  }
  return { opensAt: candidate, year, month }
}

function nextDaily(now: Date, hour: number, minute: number): Date {
  const ist = getIstParts(now)
  let candidate = istWallTimeToUtc(ist.year, ist.month, ist.day, hour, minute)
  if (candidate.getTime() <= now.getTime()) {
    const tomorrow = new Date(istWallTimeToUtc(ist.year, ist.month, ist.day, 12, 0).getTime() + 24 * 60 * 60 * 1000)
    const next = getIstParts(tomorrow)
    candidate = istWallTimeToUtc(next.year, next.month, next.day, hour, minute)
  }
  return candidate
}

export function nextOpening(rule: QuotaRule, now: Date = new Date()): { opensAt: Date; forLabel: string } {
  const cadence = rule.cadence
  if (cadence.kind === 'monthly') {
    const next = nextMonthly(now, cadence.day, cadence.hour, cadence.minute)
    const target = addIstMonths(next.year, next.month, cadence.monthsAhead)
    return {
      opensAt: next.opensAt,
      forLabel: `${monthName(target.month)} ${target.year}`,
    }
  }
  if (cadence.kind === 'monthStart') {
    const next = nextMonthly(now, 1, cadence.hour, cadence.minute)
    const target = addIstMonths(next.year, next.month, cadence.monthsAhead)
    return {
      opensAt: next.opensAt,
      forLabel: `${monthName(target.month)} ${target.year}`,
    }
  }
  if (cadence.kind === 'daily') {
    return { opensAt: nextDaily(now, cadence.hour, cadence.minute), forLabel: cadence.forLabel }
  }
  if (cadence.kind === 'daysAhead') {
    const opensAt = nextDaily(now, cadence.hour, cadence.minute)
    const visit = getIstParts(new Date(opensAt.getTime() + cadence.days * 24 * 60 * 60 * 1000))
    return {
      opensAt,
      forLabel: `${visit.day} ${monthName(visit.month)} ${visit.year}`,
    }
  }
  return {
    opensAt: istWallTimeToUtc(cadence.year, cadence.month, cadence.day, cadence.hour, cadence.minute),
    forLabel: cadence.forLabel,
  }
}

export function upcomingQuotas(temples: Temple[], now: Date = new Date(), limit = 18): UpcomingQuota[] {
  const items: UpcomingQuota[] = []
  for (const temple of temples) {
    for (const rule of temple.quotas) {
      // "check" rules have no date we can stand behind, so they never get a countdown.
      if (rule.status !== 'expected') continue
      const next = nextOpening(rule, now)
      if (next.opensAt.getTime() <= now.getTime() && rule.cadence.kind === 'fixed') continue
      items.push({
        kind: rule.cadence.kind === 'daily' ? 'daily-check' : 'expected-quota',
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
        msUntil: next.opensAt.getTime() - now.getTime(),
        source: rule.source,
        sourceKind: rule.sourceKind,
        sourceUrl: rule.sourceUrl,
      })
    }
  }
  return items.sort((a, b) => a.opensAt.getTime() - b.opensAt.getTime()).slice(0, limit)
}

export function upcomingForTemple(temple: Temple, now: Date = new Date()): UpcomingQuota[] {
  return upcomingQuotas([temple], now, 20)
}

/** Booking notes with no dated release: shown as "check the official portal". */
export function portalChecks(temple: Temple): QuotaRule[] {
  return temple.quotas.filter((rule) => rule.status === 'check')
}
