import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DATA_LAST_REVIEWED_LABEL, TEMPLES, getTemple } from '../src/data/temples'
import { en } from '../src/i18n/en'
import type { Temple } from '../src/types'
// @ts-expect-error plain-JS build script, no type declarations
import { renderTemplePage, statusBlock } from '../scripts/prerender.mjs'

const fixedRule = {
  id: 'test-fixed',
  title: 'Test release',
  detail: 'Test detail',
  status: 'expected' as const,
  sourceKind: 'news-report' as const,
  source: 'test report',
  cadence: { kind: 'fixed' as const, year: 2027, month: 1, day: 7, hour: 10, minute: 0, forLabel: 'test' },
}
const OPENS = '2027-01-07T04:30:00.000Z'

describe('no "official" claim on unofficial dates', () => {
  it('home hero and share image text do not call the dates official', () => {
    const html = readFileSync('index.html', 'utf8')
    expect(html).not.toMatch(/Official quota dates/i)
    expect(html).not.toMatch(/og:image:alt" content="[^"]*Official/i)
    expect(en.heroSub).not.toMatch(/official/i)
  })
})

describe('guide page status follows the reader clock between deploys', () => {
  it('a fixed date carries both texts, with the build-time one visible', () => {
    const before = statusBlock(fixedRule, new Date('2027-01-06T00:00:00Z'), { label: 'Status:' })
    expect(before).toContain(`data-opens="${OPENS}"`)
    expect(before).toContain('<span data-when="before">')
    expect(before).toContain('<span data-when="after" hidden>Opened · check portal for slots left</span>')

    const after = statusBlock(fixedRule, new Date('2027-01-07T05:00:00Z'), { label: 'Status:' })
    expect(after).toContain('<span data-when="before" hidden>')
    expect(after).toContain('<span data-when="after">Opened · check portal for slots left</span>')
    expect(after).not.toContain('has passed')
    expect(after).toContain('Status as of 7 Jan 2027, 10:30 am IST.')
  })

  it('recurring and check rules keep a single status line', () => {
    const tirumala = getTemple('tirumala')!
    const html = statusBlock(tirumala.quotas[0], new Date('2026-12-26T00:00:00Z'), { label: 'Status:' })
    expect(html).not.toContain('data-opens')
  })

  it('every guide page loads the small live-status script', () => {
    for (const temple of TEMPLES) {
      const html = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
      expect(html).toContain('<script src="/guide-live.js" defer></script>')
      expect(html).toContain('<script src="/sachet-alerts.js" defer></script>')
      expect(html).toContain('id="sachet-alert"')
    }
    const withFixed = { ...TEMPLES[0], quotas: [fixedRule] } as unknown as Temple
    const html = renderTemplePage(withFixed, TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL, now: new Date('2027-01-08T00:00:00Z') })
    expect(html).toContain(`data-opens="${OPENS}"`)
  })
})

describe('unconfirmed sites are never labelled official', () => {
  it('every language has the listed-site labels', async () => {
    for (const l of ['en', 'ta', 'te', 'hi', 'kn', 'mr', 'bn']) {
      const mod = await import(`../src/i18n/${l}.ts`)
      const dict = mod[l]
      for (const key of ['listedSite', 'openListedSite', 'listedNameDomain', 'guideStatusAsOf']) expect(dict[key], `${l}.${key}`).toBeTruthy()
    }
  })

  it('the app uses them for unconfirmed temples', () => {
    const app = readFileSync('src/App.tsx', 'utf8')
    // Unconfirmed sites are checked first; Jain tirths link to an official page, never a booking portal.
    expect(app).not.toContain("t('openListedSite')")
    expect(app).toContain("temple.domainUnconfirmed ? <p role=\"note\">")
    expect(TEMPLES.some((t) => t.domainUnconfirmed)).toBe(true)
  })
})
