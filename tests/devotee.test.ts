import { describe, expect, it } from 'vitest'
import { DRESS_RULES, PUBLISHED_HOURS, VISIT_RULES, dressRuleFor, hoursFor } from '../src/data/devotee'
import { getTemple } from '../src/data/temples'
import { formatHhmm, inSeason, todayAtGlance } from '../src/lib/hours'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TodayAtGlance } from '../src/components/Devotee'
import { TEMPLES } from '../src/data/temples'
import { makeTranslator } from '../src/i18n'

/** Build a UTC instant from an IST wall time. */
function ist(y: number, mo: number, d: number, h: number, mi: number): Date {
  return new Date(Date.UTC(y, mo - 1, d, h, mi) - (5 * 60 + 30) * 60 * 1000)
}

describe('devotee data is sourced', () => {
  const all = [...DRESS_RULES, ...PUBLISHED_HOURS, ...VISIT_RULES]

  it('every entry names a real temple and an https source with a checked date', () => {
    for (const entry of all) {
      expect(getTemple(entry.templeId), entry.templeId).toBeTruthy()
      expect(entry.source.url.startsWith('https://')).toBe(true)
      expect(entry.source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(entry.source.label.length).toBeGreaterThan(3)
    }
  })

  it('temple-kind sources sit on the temple’s own listed domain', () => {
    for (const entry of all.filter((item) => item.source.kind === 'temple')) {
      const temple = getTemple(entry.templeId)!
      const host = new URL(entry.source.url).hostname.replace(/^www\./, '')
      const own = [temple.officialDomain, ...(temple.otherOfficialDomains ?? []), 'tirumala.org'].map((d) =>
        d.replace(/^www\./, ''),
      )
      expect(own.some((domain) => host === domain || host.endsWith(`.${domain}`)), `${entry.templeId}: ${host}`).toBe(true)
    }
  })

  it('shows a dress drawing only where a written rule exists', () => {
    expect(DRESS_RULES.map((rule) => rule.templeId).sort()).toEqual(['guruvayur', 'padmanabhaswamy', 'tirumala'])
    expect(dressRuleFor('sabarimala')).toBeUndefined()
    expect(hoursFor('guruvayur')).toBeUndefined()
  })

  it('keeps Guruvayur’s notes in line with the government page (churidar is allowed for women)', () => {
    const guruvayur = getTemple('guruvayur')!
    expect(guruvayur.dressCode).toContain('churidar')
    expect(guruvayur.dressCode).not.toMatch(/salwar are not allowed/i)
  })
})

describe('today at a glance (IST, from the published timetable)', () => {
  const dwarka = hoursFor('dwarka')!
  // A winter-only timetable that wraps past 31 December (shape of Banke Bihari's published one).
  const bihari = {
    templeId: 'wrap-test',
    sessions: [
      { open: '08:45', close: '13:00' },
      { open: '16:30', close: '20:30' },
    ],
    season: { from: '11-11', to: '03-24' },
    source: { label: 'test', url: 'https://example.org', kind: 'temple' as const, checkedOn: '2026-12-27' },
  }

  it('is open inside a window and says when it closes', () => {
    expect(todayAtGlance(dwarka, ist(2026, 12, 26, 7, 0))).toEqual({ kind: 'open', closes: '08:00' })
    expect(todayAtGlance(dwarka, ist(2026, 12, 26, 12, 30))).toEqual({ kind: 'open', closes: '13:00' })
    expect(todayAtGlance(dwarka, ist(2026, 12, 26, 21, 29))).toEqual({ kind: 'open', closes: '21:30' })
  })

  it('is closed between windows and says when it reopens the same day', () => {
    expect(todayAtGlance(dwarka, ist(2026, 12, 26, 13, 0))).toEqual({ kind: 'closed', opens: '17:00', tomorrow: false })
    // The published 8:00–9:00 closure inside the morning window.
    expect(todayAtGlance(dwarka, ist(2026, 12, 26, 8, 15))).toEqual({ kind: 'closed', opens: '09:00', tomorrow: false })
    expect(todayAtGlance(dwarka, ist(2026, 12, 26, 5, 59))).toEqual({ kind: 'closed', opens: '06:30', tomorrow: false })
  })

  it('rolls over to tomorrow after the last window, across a month end', () => {
    expect(todayAtGlance(dwarka, ist(2026, 12, 31, 22, 0))).toEqual({ kind: 'closed', opens: '06:30', tomorrow: true })
  })

  it('handles a season that wraps past 31 December', () => {
    expect(inSeason(bihari, 12, 26)).toBe(true)
    expect(inSeason(bihari, 1, 15)).toBe(true)
    expect(inSeason(bihari, 3, 24)).toBe(true)
    expect(inSeason(bihari, 3, 25)).toBe(false)
    expect(inSeason(bihari, 7, 1)).toBe(false)
    expect(todayAtGlance(bihari, ist(2027, 7, 1, 10, 0))).toEqual({ kind: 'out-of-season' })
    // Last winter evening: tomorrow is summer, so no "opens tomorrow" guess.
    expect(todayAtGlance(bihari, ist(2027, 3, 24, 21, 0))).toEqual({ kind: 'out-of-season' })
  })

  it('uses IST even for a visitor whose clock is elsewhere', () => {
    // 01:30 UTC = 07:00 IST
    expect(todayAtGlance(dwarka, new Date(Date.UTC(2026, 11, 26, 1, 30)))).toEqual({ kind: 'open', closes: '08:00' })
  })

  it('formats times for people, not machines', () => {
    expect(formatHhmm('16:30').replace(/\s/g, ' ').toLowerCase()).toBe('4:30 pm')
    expect(formatHhmm('06:30').replace(/\s/g, ' ').toLowerCase()).toBe('6:30 am')
  })
})

describe('seasonal yatras in today at a glance', () => {
  it('say the registration sets the day instead of asking for today’s hours', () => {
    const t = makeTranslator('en')
    for (const id of ['amarnath', 'kedarnath-badrinath']) {
      const temple = TEMPLES.find((x) => x.id === id)!
      const html = renderToStaticMarkup(createElement(TodayAtGlance, { temple, now: new Date('2026-12-26T05:00:00Z'), locale: 'en', t }))
      expect(html, id).toContain('Seasonal yatra')
      expect(html, id).not.toContain('today’s hours')
    }
  })
})
