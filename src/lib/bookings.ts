import type { Temple } from '../types'
import { istWallTimeToUtc } from './ist'

/**
 * "My bookings": darshan, seva and room bookings a pilgrim has already made on a temple's
 * official portal, kept only in this browser (localStorage). Nothing is sent to any server,
 * the reminder worker included. We never ask for Aadhaar or other ID numbers, phone numbers
 * or portal passwords, and we refuse to save a note that looks like one.
 */
export const BOOKINGS_KEY = 'darshanslot-bookings'
export const BOOKINGS_FILE_KIND = 'darshanslot-bookings'
export const BOOKINGS_FILE_VERSION = 1
export const MAX_BOOKINGS = 200
export const REF_MAX = 40
export const NOTE_MAX = 200
export const PEOPLE_MAX = 50

export const BOOKING_KINDS = ['darshan', 'seva', 'stay', 'travel', 'other'] as const
export type BookingKind = (typeof BOOKING_KINDS)[number]

export interface Booking {
  id: string
  templeId: string
  /** Day of the booking, YYYY-MM-DD, in IST. */
  date: string
  /** Reporting or slot time, HH:MM in IST. Empty when the ticket has no time. */
  time: string
  kind: BookingKind
  /** Booking or reference number exactly as the portal shows it. */
  ref: string
  people: number
  note: string
}

export type BookingDraft = Omit<Booking, 'id'>

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

function validDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d && y >= 2020 && y <= 2100
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  // Strip control characters and keep the text to its limit.
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)
}

/**
 * Personal numbers we never keep. Aadhaar is 12 digits (often written 4-4-4); an Indian
 * mobile is 10 digits starting 6-9, with an optional +91 or 0. Returns what it found.
 */
export function personalNumberIn(text: string, field: 'ref' | 'note'): 'aadhaar' | 'phone' | null {
  const value = text.replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x0966))
  // Aadhaar written in groups is never a booking number.
  if (/(^|\D)\d{4}[ -]\d{4}[ -]\d{4}(\D|$)/.test(value)) return 'aadhaar'
  if (field === 'note') {
    if (/(^|\D)\d{12}(\D|$)/.test(value)) return 'aadhaar'
    if (/(^|\D)(\+?91[ -]?|0)?[6-9]\d{4}[ -]?\d{5}(\D|$)/.test(value)) return 'phone'
  }
  return null
}

export function newBookingId(random: () => number = Math.random): string {
  return `b${Date.now().toString(36)}${Math.floor(random() * 1e9).toString(36)}`
}

/** Checks one entry. Returns null for anything we would not save. */
export function normalizeBooking(input: unknown, knownTempleIds: ReadonlySet<string>): Booking | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const raw = input as Record<string, unknown>
  const templeId = typeof raw.templeId === 'string' ? raw.templeId : ''
  if (!knownTempleIds.has(templeId)) return null
  const date = typeof raw.date === 'string' ? raw.date : ''
  if (!validDate(date)) return null
  const time = typeof raw.time === 'string' && TIME_RE.test(raw.time) ? raw.time : ''
  const kind = (BOOKING_KINDS as readonly string[]).includes(raw.kind as string) ? (raw.kind as BookingKind) : 'other'
  const ref = cleanText(raw.ref, REF_MAX)
  const note = cleanText(raw.note, NOTE_MAX)
  if (personalNumberIn(ref, 'ref') || personalNumberIn(note, 'note')) return null
  const peopleNumber = typeof raw.people === 'number' ? raw.people : Number(raw.people)
  const people = Number.isFinite(peopleNumber) ? Math.min(PEOPLE_MAX, Math.max(1, Math.round(peopleNumber))) : 1
  const id = typeof raw.id === 'string' && /^[a-z0-9]{4,40}$/i.test(raw.id) ? raw.id : newBookingId()
  return { id, templeId, date, time, kind, ref, people, note }
}

export function parseBookings(raw: string | null, temples: Array<Pick<Temple, 'id'>>): Booking[] {
  if (!raw) return []
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return []
  }
  const list = Array.isArray(value) ? value : value && typeof value === 'object' ? (value as { bookings?: unknown }).bookings : null
  if (!Array.isArray(list)) return []
  const known = new Set(temples.map((temple) => temple.id))
  const seen = new Set<string>()
  const out: Booking[] = []
  for (const item of list) {
    const booking = normalizeBooking(item, known)
    if (!booking || seen.has(booking.id)) continue
    seen.add(booking.id)
    out.push(booking)
    if (out.length >= MAX_BOOKINGS) break
  }
  return out
}

/** Today's date in IST as YYYY-MM-DD. */
export function istToday(now: Date): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10)
}

function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000)
}

/** Whole days from today (IST) to the booking day: 0 today, 1 tomorrow, negative if past. */
export function daysUntil(booking: Pick<Booking, 'date'>, now: Date): number {
  return dayNumber(booking.date) - dayNumber(istToday(now))
}

function sortKey(booking: Booking): string {
  return `${booking.date}T${booking.time || '99:99'}`
}

/** Upcoming (today onwards, soonest first) and past (most recent first). */
export function splitBookings(bookings: Booking[], now: Date): { upcoming: Booking[]; past: Booking[] } {
  const upcoming: Booking[] = []
  const past: Booking[] = []
  for (const booking of bookings) (daysUntil(booking, now) >= 0 ? upcoming : past).push(booking)
  upcoming.sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
  past.sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
  return { upcoming, past }
}

/** Bookings today or tomorrow, for the small reminder shown when the site is opened. */
export function dueSoon(bookings: Booking[], now: Date): Booking[] {
  return splitBookings(bookings, now).upcoming.filter((booking) => daysUntil(booking, now) <= 1)
}

export function upsertBooking(bookings: Booking[], booking: Booking): Booking[] {
  const index = bookings.findIndex((item) => item.id === booking.id)
  if (index === -1) return [...bookings, booking].slice(-MAX_BOOKINGS)
  const next = bookings.slice()
  next[index] = booking
  return next
}

export function removeBooking(bookings: Booking[], id: string): Booking[] {
  return bookings.filter((booking) => booking.id !== id)
}

/** The moment a booking starts, as a UTC Date (time in IST; midnight IST when no time is set). */
export function bookingStart(booking: Pick<Booking, 'date' | 'time'>): Date {
  const [y, m, d] = booking.date.split('-').map(Number)
  const [hh, mm] = booking.time ? booking.time.split(':').map(Number) : [0, 0]
  return istWallTimeToUtc(y, m, d, hh, mm)
}

/* ------------------------------------------------------------------ */
/* Moving to a new phone: one small file the person keeps themselves.  */
/* ------------------------------------------------------------------ */

export function exportBookings(bookings: Booking[], now: Date = new Date()): string {
  return JSON.stringify(
    {
      kind: BOOKINGS_FILE_KIND,
      version: BOOKINGS_FILE_VERSION,
      exportedOn: istToday(now),
      bookings,
    },
    null,
    2,
  )
}

export function exportFileName(now: Date = new Date()): string {
  return `darshanslot-bookings-${istToday(now)}.json`
}

export interface ImportResult {
  bookings: Booking[]
  added: number
  updated: number
  skipped: number
  /** True when the file is not a DarshanSlot bookings file at all. */
  invalid: boolean
}

/** Adds bookings from an exported file. Same id: the file's copy wins. Bad entries are skipped. */
export function importBookings(current: Booking[], fileText: string, temples: Array<Pick<Temple, 'id'>>): ImportResult {
  let value: unknown
  try {
    value = JSON.parse(fileText)
  } catch {
    return { bookings: current, added: 0, updated: 0, skipped: 0, invalid: true }
  }
  const file = value as { kind?: unknown; bookings?: unknown }
  if (!file || typeof file !== 'object' || file.kind !== BOOKINGS_FILE_KIND || !Array.isArray(file.bookings)) {
    return { bookings: current, added: 0, updated: 0, skipped: 0, invalid: true }
  }
  const known = new Set(temples.map((temple) => temple.id))
  let next = current
  let added = 0
  let updated = 0
  let skipped = 0
  for (const item of file.bookings.slice(0, MAX_BOOKINGS)) {
    const booking = normalizeBooking(item, known)
    if (!booking) {
      skipped += 1
      continue
    }
    if (next.some((existing) => existing.id === booking.id)) updated += 1
    else added += 1
    next = upsertBooking(next, booking)
  }
  return { bookings: next, added, updated, skipped, invalid: false }
}
