import type { CrowdLevel, QuotaRule, Temple } from '../types'
import { crowdForDay } from './crowd'
import { addIstMonths, clampDay, formatIstDateTime, istWallTimeToUtc, monthName, parseIsoDate, weekdayOfIstDate } from './ist'
import { quotaTrust, type TrustLabel } from './trust'
import { dateFormat } from './dateFormat'

export type Transport = 'train' | 'flight' | 'road'

export interface PilgrimageStop {
  templeId: string
  /** YYYY-MM-DD visit date in IST. */
  date: string
}

export interface PilgrimageInput {
  stops: PilgrimageStop[]
  adults: number
  children: number
  seniors: number
  transport: Transport
  needsStay: boolean
  accessibility: boolean
}

export interface BookingStep {
  ruleId: string
  title: string
  trust: TrustLabel
  /** When the quota for this visit opens; null when no date can be stood behind. */
  opensAt: Date | null
  opensLabel: string
  /** Structured form of opensLabel so the UI can localize it. */
  opensKind: 'monthly' | 'fixed' | 'daily' | 'awaiting'
  forLabel?: string
  dailyTime?: string
  passed: boolean
  source?: string
}

export interface ItineraryStop {
  temple: Temple
  date: string
  dateLabel: string
  crowd: { level: CrowdLevel; reasons: string[] }
  booking: BookingStep[]
  documents: string[]
  travel: string
  notes: string[]
}

export const MAX_STOPS = 5
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function defaultInput(): PilgrimageInput {
  return { stops: [], adults: 2, children: 0, seniors: 0, transport: 'train', needsStay: true, accessibility: false }
}

function clampCount(value: unknown, max = 20): number {
  const n = Math.floor(Number(value))
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0
}

/** Validates anything read from storage or a shared link; unknown temples and bad dates are dropped. */
export function sanitizeInput(raw: unknown, temples: Temple[]): PilgrimageInput {
  const base = defaultInput()
  if (!raw || typeof raw !== 'object') return base
  const value = raw as Record<string, unknown>
  const ids = new Set(temples.map((temple) => temple.id))
  const stops = Array.isArray(value.stops)
    ? value.stops
        .filter((stop): stop is PilgrimageStop => {
          if (!stop || typeof stop !== 'object') return false
          const s = stop as Record<string, unknown>
          return typeof s.templeId === 'string' && ids.has(s.templeId) && typeof s.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.date)
        })
        .map((stop) => ({ templeId: stop.templeId, date: stop.date }))
        .slice(0, MAX_STOPS)
    : []
  const transport: Transport = value.transport === 'flight' || value.transport === 'road' ? value.transport : 'train'
  return {
    stops,
    adults: clampCount(value.adults ?? base.adults),
    children: clampCount(value.children),
    seniors: clampCount(value.seniors),
    transport,
    needsStay: value.needsStay !== false,
    accessibility: value.accessibility === true,
  }
}

export function encodePlan(input: PilgrimageInput): string {
  const json = JSON.stringify(input)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodePlan(encoded: string, temples: Temple[]): PilgrimageInput | null {
  try {
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
    const json = new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))
    return sanitizeInput(JSON.parse(json), temples)
  } catch {
    return null
  }
}

/** The release that serves a visit on `date`, for monthly quotas booked N months ahead. */
export function bookingForVisit(rule: QuotaRule, date: string, now: Date): BookingStep {
  const trust = quotaTrust(rule)
  const base = { ruleId: rule.id, title: rule.title, trust, source: rule.source }
  const c = rule.cadence
  if (rule.status === 'expected' && (c.kind === 'monthly' || c.kind === 'monthStart')) {
    const visit = parseIsoDate(date)
    const release = addIstMonths(visit.year, visit.month, -c.monthsAhead)
    const day = c.kind === 'monthly' ? clampDay(release.year, release.month, c.day) : 1
    const opensAt = istWallTimeToUtc(release.year, release.month, day, c.hour, c.minute)
    const passed = opensAt.getTime() <= now.getTime()
    return {
      ...base,
      opensAt,
      passed,
      opensKind: 'monthly',
      forLabel: `${monthName(visit.month)} ${visit.year}`,
      opensLabel: `${passed ? 'Opened' : `${trust.label}:`} ${formatIstDateTime(opensAt)} IST (quota for ${monthName(visit.month)} ${visit.year})`,
    }
  }
  if (rule.status === 'expected' && c.kind === 'fixed') {
    const opensAt = istWallTimeToUtc(c.year, c.month, c.day, c.hour, c.minute)
    const passed = opensAt.getTime() <= now.getTime()
    return { ...base, opensAt, passed, opensKind: 'fixed', forLabel: c.forLabel, opensLabel: `${passed ? 'Opened' : `${trust.label}:`} ${formatIstDateTime(opensAt)} IST (${c.forLabel})` }
  }
  if (rule.status === 'expected' && (c.kind === 'daily' || c.kind === 'daysAhead')) {
    const h = c.hour % 12 === 0 ? 12 : c.hour % 12
    const label = `${h}:${String(c.minute).padStart(2, '0')} ${c.hour < 12 ? 'AM' : 'PM'}`
    return { ...base, opensAt: null, passed: false, opensKind: 'daily', dailyTime: label, opensLabel: `Opens daily at ${label} IST` }
  }
  return { ...base, opensAt: null, passed: false, opensKind: 'awaiting', opensLabel: 'Awaiting official announcement — check the official portal' }
}

const SENIOR_HINT = /senior|differently abled/i
const STAY_HINT = /room|accommodation|sarai|stay/i

export function buildItinerary(input: PilgrimageInput, temples: Temple[], now: Date = new Date()): ItineraryStop[] {
  const byId = new Map(temples.map((temple) => [temple.id, temple]))
  const people = input.adults + input.seniors
  return [...input.stops]
    .filter((stop) => byId.has(stop.templeId))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((stop) => {
      const temple = byId.get(stop.templeId)!
      const { year, month, day } = parseIsoDate(stop.date)
      const crowd = crowdForDay(temple, year, month, day)
      const contact = temple.domainUnconfirmed ? 'the temple office' : temple.officialDomain
      const booking = temple.quotas.map((rule) => bookingForVisit(rule, stop.date, now))
      const documents = [
        `${people > 0 ? `${people} × ` : ''}${temple.idProof}`,
        ...(input.children > 0 ? [`Children (${input.children}): ID rules for children vary; check ${contact} before booking.`] : []),
        'Booking confirmation for every ticket, printed or on phone.',
      ]
      const travel =
        input.transport === 'flight'
          ? `Nearest airport: ${temple.nearestAirport}`
          : input.transport === 'train'
            ? `Nearest railway: ${temple.nearestRail}`
            : `By road: check routes and parking with local authorities. Nearest railway for reference: ${temple.nearestRail}`
      const notes: string[] = [`Dress code: ${temple.dressCode}`, `Phones and lockers: ${temple.lockerRules}`]
      if (input.seniors > 0) {
        const seniorRule = temple.quotas.find((rule) => SENIOR_HINT.test(rule.title))
        notes.push(
          seniorRule
            ? `Senior citizens: ${seniorRule.title} — see the booking step above.`
            : `Senior citizens: Darshan Slot has no verified senior-citizen facility details for this temple. Ask ${contact} before travel.`,
        )
      }
      if (input.accessibility) {
        notes.push(
          `Accessibility: no verified accessibility information yet. Contact the temple authority via ${contact} before travel.`,
        )
      }
      if (input.needsStay) {
        const stayRule = temple.quotas.find((rule) => STAY_HINT.test(rule.title))
        notes.push(
          stayRule
            ? `Stay: ${stayRule.title} — book only on ${contact}.`
            : 'Stay: Darshan Slot does not list accommodation for this temple. Use the official authority or a reputable provider.',
        )
      }
      return {
        temple,
        date: stop.date,
        dateLabel: `${WEEKDAYS[weekdayOfIstDate(year, month, day)]}, ${day} ${monthName(month)} ${year}`,
        crowd: { level: crowd.level, reasons: crowd.reasons },
        booking,
        documents,
        travel,
        notes,
      }
    })
}

export function todayIso(now: Date = new Date()): string {
  return dateFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

