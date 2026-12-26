/**
 * Pilgrim counts — ONLY real numbers published by the temple trust /
 * government, entered manually with source + date (see
 * scripts/update-counts.md). No estimates, no scraping, no live counter
 * exists for any of the 20 temples (audit 26 Dec 2026,
 * ~/workspace/darshanslot-pilgrim-counts/REPORT.md).
 *
 * Update burden: Tirumala ~2 min/day from news.tirumala.org;
 * Sabarimala quota in season ~5 min when TDB/court orders publish;
 * Vaishno Devi monthly ~2 min/month. If updates stop, stale logic below
 * stops calling old numbers "yesterday" and hides expired quotas.
 */

export type PilgrimCountKind = 'daily-total' | 'quota' | 'monthly' | 'seasonal-total'

export interface PilgrimCount {
  templeId: string
  kind: PilgrimCountKind
  value: number
  /** IST date the number is for (daily/quota) or period start (monthly/seasonal). */
  date: string
  /** Period end for monthly/seasonal entries. */
  periodEnd?: string
  sourceName: string
  sourceUrl: string
  /** IST date the source published the number. */
  publishedAt: string
  /** Tirumala only: Sarva Darshan wait in hours from the same bulletin. */
  waitHours?: number
  waitDate?: string
}

export const PILGRIM_COUNTS: PilgrimCount[] = [
  {
    templeId: 'tirumala',
    kind: 'daily-total',
    value: 83002,
    date: '2026-12-25',
    sourceName: 'TTD News (news.tirumala.org)',
    sourceUrl: 'https://news.tirumala.org/total-pilgrims-who-had-darshan-on-25-12-2026-83002/',
    publishedAt: '2026-12-26',
    waitHours: 36,
    waitDate: '2026-12-26',
  },
  {
    // Virtual-Q booking quota fixed by TDB, recorded in Kerala High Court
    // order SSCR 58/2026 dated 21 Dec 2026. Quota, NOT arrivals; the
    // conflicting TDB/Minister arrival series is deliberately not shown.
    templeId: 'sabarimala',
    kind: 'quota',
    value: 30000,
    date: '2026-12-26',
    sourceName: 'Kerala High Court order recording TDB decision',
    sourceUrl:
      'https://www.livelaw.in/high-court/kerala-high-court/kerala-high-court-orders-complete-withdrawal-of-spot-booking-from-december-25-563690',
    publishedAt: '2026-12-21',
  },
  {
    templeId: 'sabarimala',
    kind: 'quota',
    value: 35000,
    date: '2026-12-27',
    sourceName: 'Kerala High Court order recording TDB decision',
    sourceUrl:
      'https://www.livelaw.in/high-court/kerala-high-court/kerala-high-court-orders-complete-withdrawal-of-spot-booking-from-december-25-563690',
    publishedAt: '2026-12-21',
  },
  {
    templeId: 'vaishno-devi',
    kind: 'monthly',
    value: 665701,
    date: '2026-11-01',
    periodEnd: '2026-11-30',
    sourceName: 'Shri Mata Vaishno Devi Shrine Board',
    sourceUrl: 'https://maavaishnodevi.org/yatrastatistics',
    publishedAt: '2026-11-30',
  },
]

const DAY_MS = 86_400_000

/** IST calendar date (YYYY-MM-DD) for a moment. */
export function istDateString(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now)
}

function dayDiff(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY_MS)
}

export type CountDisplay =
  | { state: 'yesterday' | 'last-published'; entry: PilgrimCount; showWait: boolean }
  | { state: 'quota'; entries: PilgrimCount[] }
  | { state: 'monthly'; entry: PilgrimCount }
  | { state: 'not-published' }

/**
 * What may honestly be shown for a temple right now.
 * - daily-total: "yesterday" only when the entry date is yesterday IST;
 *   older entries become "last published" (never dressed as fresh).
 * - quota: only entries dated today or later IST; past quotas expire.
 * - monthly: shown with its month label; expires 4 months after period end.
 * - everything else: not-published. No estimates, ever.
 */
export function countDisplayFor(templeId: string, now: Date): CountDisplay {
  const today = istDateString(now)
  const entries = PILGRIM_COUNTS.filter((e) => e.templeId === templeId)

  const daily = entries
    .filter((e) => e.kind === 'daily-total')
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  if (daily) {
    const age = dayDiff(daily.date, today)
    if (age >= 1) {
      return {
        state: age === 1 ? 'yesterday' : 'last-published',
        entry: daily,
        showWait: Boolean(daily.waitHours && daily.waitDate && dayDiff(daily.waitDate, today) <= 1),
      }
    }
  }

  const quotas = entries
    .filter((e) => e.kind === 'quota' && dayDiff(today, e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
  if (quotas.length > 0) return { state: 'quota', entries: quotas }

  const monthly = entries
    .filter((e) => e.kind === 'monthly')
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  if (monthly && monthly.periodEnd && dayDiff(monthly.periodEnd, today) <= 120) {
    return { state: 'monthly', entry: monthly }
  }

  return { state: 'not-published' }
}
