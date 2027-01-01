import type { IstParts } from '../types'
import { dateFormat } from './dateFormat'

const IST = 'Asia/Kolkata'
const IST_OFFSET_MS = 330 * 60 * 1000

/**
 * Wall-clock parts in India Standard Time. IST is a fixed UTC+5:30 with no daylight
 * saving, so plain arithmetic gives the same answer as Intl with timeZone 'Asia/Kolkata',
 * without building a formatter on every call (the slow part on phones).
 */
export function getIstParts(date: Date = new Date()): IstParts {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS)
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
    weekday: shifted.getUTCDay(),
  }
}

export function istWallTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
): Date {
  return new Date(Date.UTC(year, month - 1, day, hour, minute, second) - 330 * 60 * 1000)
}

export function addIstMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function clampDay(year: number, month: number, day: number): number {
  return Math.min(day, daysInMonth(year, month))
}

export function istDateStamp(date: Date): string {
  const parts = getIstParts(date)
  return `${parts.year}${String(parts.month).padStart(2, '0')}${String(parts.day).padStart(2, '0')}`
}

export function formatIstClock(date: Date = new Date(), localeTag = 'en-IN'): string {
  return dateFormat(localeTag, {
    numberingSystem: 'latn',
    timeZone: IST,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h12',
  }).format(date)
}

export function formatIstDateTime(date: Date, localeTag = 'en-IN'): string {
  return dateFormat(localeTag, {
    numberingSystem: 'latn',
    timeZone: IST,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h12',
  }).format(date)
}

export function formatIstMonthYear(year: number, month: number, localeTag = 'en-IN'): string {
  return dateFormat(localeTag, {
    numberingSystem: 'latn',
    timeZone: IST,
    month: 'long',
    year: 'numeric',
  }).format(istWallTimeToUtc(year, month, 1, 12, 0))
}

export function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function parseIsoDate(value: string): { year: number; month: number; day: number } {
  const [year, month, day] = value.split('-').map(Number)
  return { year, month, day }
}

export function weekdayOfIstDate(year: number, month: number, day: number): number {
  return getIstParts(istWallTimeToUtc(year, month, day, 12, 0)).weekday
}

export interface CountdownLabels {
  now: string
  sec: (n: number) => string
  daysHours: (d: number, h: number) => string
  dayHours: (d: number, h: number) => string
  hoursMin: (h: number, m: number) => string
  min: (m: number) => string
}

const EN_COUNTDOWN: CountdownLabels = {
  now: 'opening now',
  sec: (n) => `in ${n} sec`,
  daysHours: (d, h) => `in ${d} days ${h} hr`,
  dayHours: (d, h) => `in ${d} day ${h} hr`,
  hoursMin: (h, m) => `in ${h} hr ${m} min`,
  min: (m) => `in ${m} min`,
}

/** Countdown text; the millisecond value is timezone/locale independent. */
export function formatCountdown(msUntil: number, labels: CountdownLabels = EN_COUNTDOWN): string {
  if (msUntil <= 0) return labels.now
  if (msUntil < 60000) {
    const seconds = Math.max(1, Math.ceil(msUntil / 1000))
    return labels.sec(seconds)
  }
  const totalMinutes = Math.floor(msUntil / 60000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60
  if (days > 0) return days === 1 ? labels.dayHours(days, hours) : labels.daysHours(days, hours)
  if (hours > 0) return labels.hoursMin(hours, minutes)
  return labels.min(minutes)
}

export function monthName(month: number, localeTag = 'en-IN'): string {
  return dateFormat(localeTag, { month: 'long', timeZone: 'UTC', numberingSystem: 'latn' }).format(
    new Date(Date.UTC(2027, month - 1, 1)),
  )
}

/** "Tue, 19 Jan 2027" in IST. */
export function formatIstDate(date: Date, localeTag = 'en-IN'): string {
  return dateFormat(localeTag, {
    numberingSystem: 'latn',
    timeZone: IST,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
    .format(date)
    .replace(/,\s*(\d{4})$/, ' $1')
}

/** "10:00 am" in IST. */
export function formatIstTime(date: Date, localeTag = 'en-IN'): string {
  return dateFormat(localeTag, {
    numberingSystem: 'latn',
    timeZone: IST,
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h12',
  }).format(date)
}

/** "25 Dec" in IST. */
export function formatIstDayMonth(date: Date, localeTag = 'en-IN'): string {
  return dateFormat(localeTag, { timeZone: IST, day: 'numeric', month: 'short', numberingSystem: 'latn' }).format(date)
}
