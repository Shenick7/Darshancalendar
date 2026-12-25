import type { QuotaRule } from '../types'
import { formatIstDateTime, istWallTimeToUtc } from '../lib/ist'

function time12(hour: number, minute: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12
  return `${h}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`
}

function ordinal(day: number): string {
  const tail = day % 100 >= 11 && day % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[day % 10] ?? 'th'
  return `${day}${tail}`
}

const AHEAD = ['in the same month', 'in the next month', 'two months later', 'three months later', 'four months later']

/** Plain-English release rule, with no countdown, for static pages that must stay true after build day. */
export function describeCadence(rule: QuotaRule): string {
  const c = rule.cadence
  switch (c.kind) {
    case 'monthly':
      return `Around the ${ordinal(c.day)} of each month at ${time12(c.hour, c.minute)} IST, for darshan ${AHEAD[c.monthsAhead] ?? `${c.monthsAhead} months later`}.`
    case 'monthStart':
      return `On the 1st of each month at ${time12(c.hour, c.minute)} IST, for darshan ${AHEAD[c.monthsAhead] ?? `${c.monthsAhead} months later`}.`
    case 'daily':
      return `Daily at ${time12(c.hour, c.minute)} IST (${c.forLabel}).`
    case 'daysAhead':
      return `Daily at ${time12(c.hour, c.minute)} IST, for visits up to ${c.days} days ahead.`
    case 'fixed':
      return `${formatIstDateTime(istWallTimeToUtc(c.year, c.month, c.day, c.hour, c.minute))} IST, for ${c.forLabel}.`
  }
}
