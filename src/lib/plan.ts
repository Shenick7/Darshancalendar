import type { QuotaRule, Temple, UpcomingQuota } from '../types'
import { addIstMonths, clampDay, formatIstDateTime, getIstParts, istWallTimeToUtc, monthName } from './ist'

export interface VisitMonth {
  year: number
  month: number
  /** "2027-04", used in the URL and in storage. */
  key: string
  label: string
}

export type PlanStatus = 'upcoming' | 'released'

export interface TirumalaPlan {
  rule: QuotaRule
  visit: VisitMonth
  status: PlanStatus
  releaseAt: Date
  releaseLabel: string
  msUntil: number
  /** Ready for the reminder, calendar and share-card helpers. */
  quota: UpcomingQuota
}

export function visitKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`
}

export function parseVisitKey(value: string | null | undefined): { year: number; month: number } | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  if (month < 1 || month > 12) return null
  return { year, month }
}

/** The dated, monthly TTD quotas a plan can be built on. "Check" rules never get a date. */
export function plannableRules(temple: Temple): QuotaRule[] {
  return temple.quotas.filter((rule) => rule.status === 'expected' && rule.cadence.kind === 'monthly')
}

/** The current IST month and the next `count - 1` months. */
export function visitMonthOptions(now: Date = new Date(), count = 6): VisitMonth[] {
  const ist = getIstParts(now)
  return Array.from({ length: count }, (_, index) => {
    const { year, month } = addIstMonths(ist.year, ist.month, index)
    return { year, month, key: visitKey(year, month), label: `${monthName(month)} ${year}` }
  })
}

/**
 * When the quota for a visit month opens: `monthsAhead` months earlier, on the rule's day and time (IST).
 * Returns null for a rule that is not a dated monthly release.
 */
export function planForVisit(
  temple: Temple,
  ruleId: string,
  visitYear: number,
  visitMonth: number,
  now: Date = new Date(),
): TirumalaPlan | null {
  const rule = plannableRules(temple).find((item) => item.id === ruleId)
  if (!rule || rule.cadence.kind !== 'monthly') return null
  const { day, hour, minute, monthsAhead } = rule.cadence
  const release = addIstMonths(visitYear, visitMonth, -monthsAhead)
  const releaseAt = istWallTimeToUtc(release.year, release.month, clampDay(release.year, release.month, day), hour, minute)
  const msUntil = releaseAt.getTime() - now.getTime()
  const visit: VisitMonth = {
    year: visitYear,
    month: visitMonth,
    key: visitKey(visitYear, visitMonth),
    label: `${monthName(visitMonth)} ${visitYear}`,
  }
  const releaseLabel = formatIstDateTime(releaseAt)
  return {
    rule,
    visit,
    status: msUntil > 0 ? 'upcoming' : 'released',
    releaseAt,
    releaseLabel,
    msUntil,
    quota: {
      kind: 'expected-quota',
      ruleId: rule.id,
      templeId: temple.id,
      templeName: temple.shortName,
      title: rule.title,
      detail: rule.detail,
      officialUrl: temple.officialUrl,
      officialDomain: temple.officialDomain,
      opensAt: releaseAt,
      opensAtIstLabel: releaseLabel,
      forLabel: visit.label,
      msUntil,
      source: rule.source,
      sourceKind: rule.sourceKind,
      sourceUrl: rule.sourceUrl,
    },
  }
}

export interface SavedPlan {
  ruleId: string
  visit: string
}

/**
 * Read a plan from ?plan=&visit= or from storage, keeping only values the app knows.
 * A visit month before `earliest` ("YYYY-MM") is dropped, so an old saved plan doesn't stick.
 */
export function readSavedPlan(
  temple: Temple,
  raw: Partial<SavedPlan> | null | undefined,
  earliest?: string,
): SavedPlan | null {
  if (!raw?.ruleId || !raw.visit) return null
  if (!plannableRules(temple).some((rule) => rule.id === raw.ruleId)) return null
  if (!parseVisitKey(raw.visit)) return null
  if (earliest && raw.visit < earliest) return null
  return { ruleId: raw.ruleId, visit: raw.visit }
}

export function planUrl(siteUrl: string, plan: SavedPlan): string {
  const params = new URLSearchParams({ plan: plan.ruleId, visit: plan.visit })
  return `${siteUrl}/?${params.toString()}#plan`
}
