import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { TEMPLES } from '../src/data/temples'
import { en } from '../src/i18n/en'
import { loadLocale, translate } from '../src/i18n'
// @ts-expect-error plain-JS build script, no type declarations
import { fillTempleCounts } from '../scripts/prerender.mjs'

describe('temple dataset integrity', () => {
  it('contains 23 temples and 22 Jain tirths, with Tirumala as the flagship', () => {
    expect(TEMPLES).toHaveLength(45)
    expect(TEMPLES.filter((temple) => temple.tradition === 'jain')).toHaveLength(22)
    expect(TEMPLES.filter((temple) => temple.flagship)).toHaveLength(1)
    expect(TEMPLES[0].id).toBe('tirumala')
  })

  it('links every dated quota to the notice or report its date rests on', () => {
    const dated = TEMPLES.flatMap((temple) => temple.quotas.filter((rule) => rule.status === 'expected'))
    expect(dated.length).toBeGreaterThan(0)
    for (const rule of dated) {
      expect(rule.sourceUrl, rule.id).toMatch(/^https:\/\/[^\s]+$/)
      expect(rule.source, rule.id).toBeTruthy()
    }
  })

  it('gives every temple an https official URL, dress code and checklist', () => {
    const ids = new Set<string>()
    for (const temple of TEMPLES) {
      expect(ids.has(temple.id)).toBe(false)
      ids.add(temple.id)
      expect(temple.officialUrl.startsWith('https://')).toBe(true)
      expect(temple.officialUrl).toContain(temple.officialDomain.replace(/^www\./, ''))
      expect(temple.dressCode.trim().length).toBeGreaterThan(20)
      expect(temple.idProof.trim().length).toBeGreaterThan(10)
      expect(temple.lockerRules.trim().length).toBeGreaterThan(10)
      expect(temple.darshanTimings.trim().length).toBeGreaterThan(10)
      expect(temple.nearestRail.trim().length).toBeGreaterThan(5)
      expect(temple.nearestAirport.trim().length).toBeGreaterThan(5)
      expect(temple.checklist.length).toBeGreaterThan(1)
      // Jain tirths book no darshan online, so they carry no quota rules; every other temple has one.
      if (temple.tradition === 'jain') expect(temple.quotas).toEqual([])
      else expect(temple.quotas.length).toBeGreaterThan(0)
    }
  })
})

describe('temple count shown to devotees', () => {
  it('comes from the dataset in every language, never a typed number', async () => {
    const n = TEMPLES.length
    for (const key of ['heroSub', 'navTemples', 'templesTitle', 'showAll20'] as const) {
      expect(en[key], key).toContain('{count}')
      expect(translate('en', key), key).toContain(String(n))
      expect(translate('en', key), key).not.toContain('{count}')
    }
    expect(translate('en', 'navTemples')).toBe(`${n} temples`)
    await loadLocale('bn')
    expect(translate('bn', 'navTemples')).toBe(`${n}টি মন্দির`)
    // The fake-site warning names no count: one listed site (Khatu Shyam) is not confirmed as official.
    expect(en.unverifiedBody).not.toMatch(/\d/)
  })

  it('the build fills the home page counts from the dataset', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const filled = fillTempleCounts(html.replace(/\b23 /g, '7 '), TEMPLES.length)
    expect(filled).toContain(`for ${TEMPLES.length} temples.`)
    expect(filled).toContain(`${TEMPLES.length} major Indian shrines`)
    expect(filled).not.toMatch(/\b7 (temples|major)/)
  })
})

describe('temples added for fully online booking', () => {
  it('each names its official portal and gives no guessed release date', () => {
    for (const id of ['srisailam', 'omkareshwar', 'amarnath']) {
      const temple = TEMPLES.find((t) => t.id === id)!
      expect(temple, id).toBeDefined()
      expect(temple.reviewedOn).toBe('2026-12-27')
      for (const rule of temple.quotas) expect(rule.status, rule.id).toBe('check')
    }
    expect(TEMPLES.find((t) => t.id === 'amarnath')!.seasonal).toBe(true)
  })
})
