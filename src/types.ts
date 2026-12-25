export type Region =
  | 'South'
  | 'North'
  | 'West'
  | 'East'
  | 'Central'
  | 'Himalaya'
  | 'Northeast'

export type CrowdLevel = 'calm' | 'moderate' | 'high' | 'extreme' | 'closed'

export type TempleTradition = 'vishnu' | 'shiva' | 'devi' | 'krishna' | 'sikh' | 'sai' | 'ayyappa' | 'ganesha' | 'rama'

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

export interface QuotaRule {
  id: string
  title: string
  detail: string
  status: QuotaStatus
  /** Where the date or time comes from, shown next to the countdown. */
  source?: string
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
}

export interface DayCrowd {
  date: string
  level: CrowdLevel
  reasons: string[]
}
