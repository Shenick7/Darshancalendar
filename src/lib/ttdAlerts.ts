import { DATA_LAST_REVIEWED, getTemple } from '../data/temples'
import type { QuotaRule, Temple } from '../types'
import { formatIstDateTime } from './ist'
import { nextOpening } from './quota'
import { quotaTrust, type TrustKind } from './trust'

/** Official TTD news home, checked for a newer quota notice than the ones already in the repo. */
export const TTD_NEWS_URL = 'https://news.tirumala.org/'
export const TTD_BOOKING_URL = 'https://ttdevasthanams.ap.gov.in'
/** When this feature last read news.tirumala.org. No April 2027 quota notice was published then. */
export const TTD_NEWS_CHECKED_AT = '2027-01-02T07:55:00.000Z'
export const TTD_NEWS_CHECKED_LABEL = '2 Jan 2027, 1:25 pm IST'

export type TtdAlertStatus = 'confirmed' | 'expected' | 'unannounced'

export interface TtdReleaseAlert {
  ruleId: string
  title: string
  detail: string
  status: TtdAlertStatus
  /** Present only when a date is shown. Null when the next date is not announced. */
  opensAt: Date | null
  opensAtIstLabel: string | null
  forLabel: string | null
  source?: string
  sourceUrl?: string
  officialUrl: string
  officialDomain: string
  trustKind: TrustKind
}

function tirumala(): Temple {
  const temple = getTemple('tirumala')
  if (!temple) throw new Error('Tirumala is missing from the temple dataset')
  return temple
}

function statusFor(rule: QuotaRule, opensAt: Date, now: Date): TtdAlertStatus {
  if (rule.status === 'check') return 'unannounced'
  if (rule.cadence.kind === 'fixed' && opensAt.getTime() <= now.getTime()) return 'unannounced'
  const trust = quotaTrust(rule)
  if (trust.kind === 'confirmed') return 'confirmed'
  // past-official-notices and news reports are estimates, never shown as confirmed.
  return 'expected'
}

/**
 * One row per TTD online quota the site already tracks.
 * Monthly rules use the site's existing cadence, labelled expected until TTD publishes that month.
 * A passed one-off date, or a rule with no date, is "date not announced yet" — never a guessed next day.
 */
export function ttdReleaseAlerts(now: Date = new Date()): TtdReleaseAlert[] {
  const temple = tirumala()
  return temple.quotas.map((rule) => {
    const next = rule.status === 'check' ? null : nextOpening(rule, now)
    const status = next ? statusFor(rule, next.opensAt, now) : 'unannounced'
    const showDate = status !== 'unannounced' && next !== null
    return {
      ruleId: rule.id,
      title: rule.title,
      detail: rule.detail,
      status,
      opensAt: showDate ? next.opensAt : null,
      opensAtIstLabel: showDate ? formatIstDateTime(next.opensAt) : null,
      forLabel: showDate ? next.forLabel : null,
      source: rule.source,
      sourceUrl: rule.sourceUrl,
      officialUrl: temple.officialUrl,
      officialDomain: temple.officialDomain,
      trustKind: status === 'unannounced' ? 'awaiting' : status === 'confirmed' ? 'confirmed' : 'expected',
    }
  })
}

export function datedTtdAlerts(alerts: TtdReleaseAlert[]): TtdReleaseAlert[] {
  return alerts.filter((alert) => alert.opensAt !== null && alert.opensAt.getTime() > 0)
}

export const TTD_RULES_REVIEWED_ON = DATA_LAST_REVIEWED
