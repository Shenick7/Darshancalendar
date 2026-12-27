import type { DayCrowd, Temple, UpcomingQuota } from '../types'
import { bestDaysThisMonth } from './crowd'
import {
  addIstMonths,
  clampDay,
  formatIstDateTime,
  formatIstMonthYear,
  getIstParts,
  istWallTimeToUtc,
  monthName,
} from './ist'

export interface TripMonthOption {
  year: number
  month: number
  key: string
  label: string
}

export interface ReverseQuotaItem extends UpcomingQuota {
  passed: boolean
}

export interface ReverseTripPlan {
  visitYear: number
  visitMonth: number
  visitLabel: string
  bookingYear: number
  bookingMonth: number
  bookingWindowLabel: string
  quotas: ReverseQuotaItem[]
  calmDays: DayCrowd[]
}

/**
 * Generates the next `count` target visit months starting 1 month ahead of `now` in IST
 * (defaulting to the upcoming 3-months-ahead TTD booking horizon).
 */
export function tripMonthOptions(now: Date = new Date(), count = 12): TripMonthOption[] {
  const ist = getIstParts(now)
  const options: TripMonthOption[] = []
  for (let offset = 1; offset <= count; offset += 1) {
    const target = addIstMonths(ist.year, ist.month, offset)
    options.push({
      year: target.year,
      month: target.month,
      key: `${target.year}-${String(target.month).padStart(2, '0')}`,
      label: formatIstMonthYear(target.year, target.month),
    })
  }
  return options
}

/**
 * Default trip month: 3 months ahead of the next upcoming TTD monthly release
 * (so if today is 25 Dec 2026, next TTD release is Jan 2027 -> default visit month is April 2027).
 */
export function defaultTripMonthKey(now: Date = new Date()): string {
  const ist = getIstParts(now)
  const releaseOffset = ist.day > 24 ? 1 : 0
  const release = addIstMonths(ist.year, ist.month, releaseOffset)
  const visit = addIstMonths(release.year, release.month, 3)
  return `${visit.year}-${String(visit.month).padStart(2, '0')}`
}

/**
 * Reverse-plans TTD monthly quotas for a chosen visit month (e.g. May 2027 -> 19–24 Feb 2027 IST).
 */
export function planTirumalaTripMonth(
  tirumala: Temple,
  visitYear: number,
  visitMonth: number,
  now: Date = new Date(),
): ReverseTripPlan {
  const booking = addIstMonths(visitYear, visitMonth, -3)
  const visitLabel = `${monthName(visitMonth)} ${visitYear}`
  const bookingWindowLabel = `19–24 ${monthName(booking.month)} ${booking.year}`

  const quotas: ReverseQuotaItem[] = tirumala.quotas
    // Only the batch released about three months ahead; the monthly homam is booked a month before.
    .filter((rule) => rule.status === 'expected' && rule.cadence.kind === 'monthly' && rule.cadence.monthsAhead >= 3)
    .map((rule) => {
      if (rule.cadence.kind !== 'monthly') throw new Error('Expected monthly cadence')
      const ruleBooking = addIstMonths(visitYear, visitMonth, -rule.cadence.monthsAhead)
      const day = clampDay(ruleBooking.year, ruleBooking.month, rule.cadence.day)
      const opensAt = istWallTimeToUtc(
        ruleBooking.year,
        ruleBooking.month,
        day,
        rule.cadence.hour,
        rule.cadence.minute,
      )
      const msUntil = opensAt.getTime() - now.getTime()
      return {
        kind: 'expected-quota' as const,
        ruleId: rule.id,
        templeId: tirumala.id,
        templeName: tirumala.shortName,
        title: rule.title,
        detail: rule.detail,
        officialUrl: tirumala.officialUrl,
        officialDomain: tirumala.officialDomain,
        opensAt,
        opensAtIstLabel: formatIstDateTime(opensAt),
        forLabel: visitLabel,
        msUntil,
        source: rule.source,
        passed: msUntil <= 0,
      }
    })
    .sort((a, b) => a.opensAt.getTime() - b.opensAt.getTime())

  const calmDays = bestDaysThisMonth(tirumala, visitYear, visitMonth)

  return {
    visitYear,
    visitMonth,
    visitLabel,
    bookingYear: booking.year,
    bookingMonth: booking.month,
    bookingWindowLabel,
    quotas,
    calmDays,
  }
}
