export type Region =
  | 'South'
  | 'North'
  | 'West'
  | 'East'
  | 'Central'
  | 'Himalaya'
  | 'Northeast'

export type CrowdLevel = 'calm' | 'moderate' | 'high' | 'extreme' | 'closed'

export type TempleTradition = 'vishnu' | 'shiva' | 'devi' | 'krishna' | 'sikh' | 'sai' | 'ayyappa' | 'ganesha' | 'rama' | 'jain'

export type QuotaCadence =
  | {
      kind: 'monthly'
      day: number
      hour: number
      minute: number
      monthsAhead: number
    }
  | {
      kind: 'monthStart'
      hour: number
      minute: number
      monthsAhead: number
    }
  | {
      kind: 'daily'
      hour: number
      minute: number
      forLabel: string
    }
  | {
      kind: 'daysAhead'
      days: number
      hour: number
      minute: number
    }
  | {
      kind: 'fixed'
      year: number
      month: number
      day: number
      hour: number
      minute: number
      forLabel: string
    }

/**
 * expected: a dated release worth a countdown. Either announced, or projected from the
 *   trust's most recent official notices (say which in `source`).
 * check: no dated release we can stand behind. Shown as "check the official portal",
 *   never with a countdown or a reminder.
 */
export type QuotaStatus = 'expected' | 'check'

/**
 * Where a dated release comes from. Drives the trust label shown with every date.
 * official-notice: the trust has published this exact date and time.
 * past-official-notices: projected from the trust's most recent official notices.
 * news-report: reported by the press; not yet confirmed by the trust.
 */
export type SourceKind = 'official-notice' | 'past-official-notices' | 'news-report'

export interface QuotaRule {
  id: string
  title: string
  detail: string
  status: QuotaStatus
  /** Where the date or time comes from, shown next to the countdown. */
  source?: string
  /** Required for every `expected` rule: what kind of evidence the date rests on. */
  sourceKind?: SourceKind
  /** Link to the notice or report the date comes from, when one exists. */
  sourceUrl?: string
  cadence: QuotaCadence
}

export interface FestivalWindow {
  name: string
  start: string
  end: string
  level: CrowdLevel
  appliesTo?: TempleTradition[] | 'all'
}

export interface Temple {
  id: string
  name: string
  shortName: string
  deity: string
  city: string
  state: string
  region: Region
  tradition: TempleTradition
  /** Jain tirths only: the tradition an official page names. Left out where no official page says. */
  sect?: 'shwetambar' | 'digambar' | 'both'
  flagship?: boolean
  /** Other names people search by, such as Tirupati or Balaji. */
  aliases?: string[]
  officialUrl: string
  officialDomain: string
  /** Other addresses the same trust runs, each checked against the trust's own pages. */
  otherOfficialDomains?: string[]
  /** True when we could not confirm the listed site belongs to the trust. */
  domainUnconfirmed?: boolean
  officialNote: string
  summary: string
  dressCode: string
  idProof: string
  lockerRules: string
  darshanTimings: string
  nearestRail: string
  nearestAirport: string
  freeDarshan: string
  bookingNotes: string
  crowdNotes: string
  quotas: QuotaRule[]
  peakFestivals: FestivalWindow[]
  checklist: string[]
  /** A seasonal yatra with no daily timetable: the permit or registration sets the day. */
  seasonal?: boolean
  /** ISO date (YYYY-MM-DD) this temple's rules were last reviewed against official sources. */
  reviewedOn?: string
}

export interface IstParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
  weekday: number
}

export type QuotaKind = 'expected-quota' | 'daily-check'

export interface UpcomingQuota {
  kind: QuotaKind
  ruleId: string
  templeId: string
  templeName: string
  title: string
  detail: string
  officialUrl: string
  officialDomain: string
  opensAt: Date
  opensAtIstLabel: string
  forLabel: string
  msUntil: number
  source?: string
  sourceKind?: SourceKind
  /** Link to the notice or report the date rests on. */
  sourceUrl?: string
}

export interface DayCrowd {
  date: string
  level: CrowdLevel
  reasons: string[]
}
