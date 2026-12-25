import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
// @ts-expect-error plain JS Cloudflare worker without type declarations
import { QUOTA_RULES } from '../worker/darshancalendar-push.js'

interface WorkerRule {
  id: string
  templeId: string
  officialUrl: string
  cadence: Record<string, unknown>
}

describe('push worker schedule', () => {
  it('matches every dated rule in the temple dataset, so push alerts never drift from the site', () => {
    const siteRules = TEMPLES.flatMap((temple) =>
      temple.quotas
        .filter((rule) => rule.status === 'expected' && rule.cadence.kind !== 'daily' && rule.cadence.kind !== 'daysAhead')
        .map((rule) => ({ id: rule.id, templeId: temple.id, officialUrl: temple.officialUrl, cadence: rule.cadence })),
    )
    const workerRules = (QUOTA_RULES as WorkerRule[]).map((rule) => ({
      id: rule.id,
      templeId: rule.templeId,
      officialUrl: rule.officialUrl,
      cadence: Object.fromEntries(Object.entries(rule.cadence).filter(([key]) => key !== 'forLabel' || rule.cadence.kind === 'fixed')),
    }))
    expect(workerRules).toEqual(siteRules)
  })
})
