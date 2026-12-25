import { EKADASHI, NATIONAL_FESTIVALS, PURNIMA, SANKASHTI, inRange, lookupNamed } from '../data/calendar'
import type { CrowdLevel, DayCrowd, Temple } from '../types'
import { daysInMonth, isoDate, weekdayOfIstDate } from './ist'

const LEVEL_RANK: Record<CrowdLevel, number> = {
  closed: -1,
  calm: 0,
  moderate: 1,
  high: 2,
  extreme: 3,
}

function raise(current: CrowdLevel, next: CrowdLevel): CrowdLevel {
  return LEVEL_RANK[next] > LEVEL_RANK[current] ? next : current
}

function isSummerHoliday(month: number, day: number): boolean {
  return (month === 5 && day >= 10) || (month === 6 && day <= 20)
}

function isShravanMonday(year: number, month: number, day: number, weekday: number): boolean {
  if (weekday !== 1) return false
  if (year === 2026) return (month === 7 && day >= 20) || (month === 8 && day <= 17)
  if (year === 2027) return (month === 7 && day >= 19) || (month === 8 && day <= 16)
  return month === 7 || month === 8
}

export function crowdForDay(temple: Temple, year: number, month: number, day: number): DayCrowd {
  const date = isoDate(year, month, day)

  if (temple.id === 'kedarnath-badrinath') {
    const open = month >= 5 && month <= 10
    if (!open) {
      return {
        date,
        level: 'closed',
        reasons: ['Temples are usually closed for winter (Nov–Apr); confirm seasonal opening dates officially'],
      }
    }
  }

  // A closed window (season gap) wins over every crowd signal.
  for (const window of temple.peakFestivals) {
    if (window.level === 'closed' && inRange(date, window.start, window.end)) {
      return { date, level: 'closed', reasons: [window.name] }
    }
  }

  const weekday = weekdayOfIstDate(year, month, day)
  const reasons: string[] = []
  let level: CrowdLevel = 'calm'

  if (weekday === 0 || weekday === 6) {
    level = raise(level, 'high')
    reasons.push(weekday === 6 ? 'Saturday weekend rush' : 'Sunday weekend rush')
  } else if (weekday === 5) {
    level = raise(level, 'moderate')
    reasons.push('Friday travel build-up')
  }

  const ekadashi = lookupNamed(EKADASHI, date)
  if (ekadashi) {
    const vishnuFamily = ['vishnu', 'krishna', 'rama', 'ayyappa'].includes(temple.tradition)
    if (vishnuFamily) {
      const isVaikunta = ekadashi.name.toLowerCase().includes('vaikunta')
      level = raise(level, isVaikunta ? 'extreme' : 'high')
      reasons.push(ekadashi.name)
    } else if (!ekadashi.name.toLowerCase().includes('vaikunta')) {
      level = raise(level, 'moderate')
      reasons.push(ekadashi.name)
    }
  }

  const purnima = lookupNamed(PURNIMA, date)
  if (purnima) {
    level = raise(level, 'high')
    reasons.push(purnima.name)
  }

  const festival = lookupNamed(NATIONAL_FESTIVALS, date)
  if (festival) {
    level = raise(level, 'extreme')
    reasons.push(festival.name)
  }

  if (isSummerHoliday(month, day)) {
    level = raise(level, weekday === 0 || weekday === 6 ? 'extreme' : 'high')
    reasons.push('Summer school holidays')
  }

  if (temple.tradition === 'shiva' && isShravanMonday(year, month, day, weekday)) {
    level = raise(level, 'extreme')
    reasons.push('Shravan Monday')
  }

  if (temple.id === 'siddhivinayak' && weekday === 2) {
    level = raise(level, 'extreme')
    reasons.push('Tuesday is the weekly peak at Siddhivinayak')
  }

  const sankashti = lookupNamed(SANKASHTI, date)
  if (temple.tradition === 'ganesha' && sankashti) {
    level = raise(level, weekday === 2 ? 'extreme' : 'high')
    reasons.push(weekday === 2 ? 'Angarki Sankashti Chaturthi' : sankashti.name)
  }

  for (const window of temple.peakFestivals) {
    if (inRange(date, window.start, window.end)) {
      level = raise(level, window.level)
      reasons.push(window.name)
    }
  }

  if (reasons.length === 0) {
    reasons.push('Regular weekday darshan')
  }

  return { date, level, reasons }
}

export function monthCrowd(temple: Temple, year: number, month: number): DayCrowd[] {
  const count = daysInMonth(year, month)
  return Array.from({ length: count }, (_, index) => crowdForDay(temple, year, month, index + 1))
}

export function bestDaysThisMonth(
  temple: Temple,
  year: number,
  month: number,
  fromDate?: string,
): DayCrowd[] {
  const candidates = monthCrowd(temple, year, month).filter((day) => (fromDate ? day.date >= fromDate : true))
  // Calm days first, then moderate ones only to fill the list; shown in date order.
  const calm = candidates.filter((day) => day.level === 'calm')
  const moderate = candidates.filter((day) => day.level === 'moderate')
  return [...calm, ...moderate]
    .slice(0, 8)
    .sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Best days from `fromDate` onward. When none are left this month, look at next month
 * so the planner never ends on "no good days" unless the shrine is closed seasonally.
 */
export function upcomingBestDays(
  temple: Temple,
  year: number,
  month: number,
  fromDate?: string,
): { year: number; month: number; days: DayCrowd[]; rolledOver: boolean } {
  const days = bestDaysThisMonth(temple, year, month, fromDate)
  if (days.length > 0 || !fromDate) return { year, month, days, rolledOver: false }
  const nextYear = month === 12 ? year + 1 : year
  const nextMonth = month === 12 ? 1 : month + 1
  const nextDays = bestDaysThisMonth(temple, nextYear, nextMonth)
  if (nextDays.length === 0) {
    return { year, month, days: [], rolledOver: false }
  }
  return { year: nextYear, month: nextMonth, days: nextDays, rolledOver: true }
}

export const CROWD_LABEL: Record<CrowdLevel, string> = {
  calm: 'Calm / Low',
  moderate: 'Moderate',
  high: 'High / Weekend',
  extreme: 'Extreme / Festival',
  closed: 'Closed (winter)',
}
