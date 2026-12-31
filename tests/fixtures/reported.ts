import type { Temple } from '../../src/types'
import { getTemple } from '../../src/data/temples'

/**
 * The site shows only official dates now, so no live rule rests on a news report.
 * This fixture keeps the Reported label covered: a copy of Sabarimala with one press-reported,
 * fixed opening (the old 26 Dec 2026 Makaravilakku Virtual-Q release).
 */
export const REPORTED_RULE_ID = 'sabarimala-makara-1'

export const reportedTemple: Temple = (() => {
  const base = getTemple('sabarimala')!
  return {
    ...base,
    quotas: [
      {
        id: REPORTED_RULE_ID,
        title: 'Makaravilakku Virtual-Q (first half)',
        detail: 'First half of the Virtual-Q slots for 30 Dec to 14 Jan. Coupons are free.',
        status: 'expected',
        source: 'reported by Kerala Kaumudi on 22 Dec 2026; confirm on sabarimalaonline.org',
        sourceKind: 'news-report',
        sourceUrl: 'https://keralakaumudi.com/kerala/general/sabarimala-makaravilakku-virtual-booking-30000-slots-1840025',
        cadence: { kind: 'fixed', year: 2026, month: 12, day: 26, hour: 10, minute: 0, forLabel: '30 Dec – 14 Jan darshan' },
      },
      ...base.quotas,
    ],
  }
})()
