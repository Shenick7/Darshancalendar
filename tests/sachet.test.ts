import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { TEMPLES } from '../src/data/temples'
import { TEMPLE_DISTRICTS, templeDistrictFor } from '../src/data/templeDistricts'
import {
  alertMatchesTemple,
  alertsForTemple,
  parseSachetAlert,
  parseSachetFeed,
  templesWithAlerts,
} from '../src/lib/sachet'
import { SachetCardFlag, SachetHomeSummary, SachetProvider, SachetTempleNotice } from '../src/components/SachetAlerts'
import { makeTranslator } from '../src/i18n'
import { getTemple } from '../src/data/temples'

const NOW = new Date('2027-01-01T20:00:00Z')

const rudraprayag = {
  id: 'IN-avalanche-1',
  event: 'Avalanche',
  headline: 'Avalanche with low danger level is likely over Chamoli, Pithoragarh, Rudraprayag, Uttarkashi.',
  severity: 'Minor',
  areaDesc: '4 districts of Uttarakhand',
  sent: '2027-01-01T16:30:46+05:30',
  expires: '2027-01-02T17:30:00+05:30',
  instruction: 'Valley movement with care.',
  url: 'https://sachet.ndma.gov.in/cap_public_website/FetchXMLFile?identifier=1798801137418009',
}

const maduraiRain = {
  identifier: 'rain-madurai',
  disaster_type: 'Rain',
  warning_message: 'Moderate rain over Madurai district of Tamil Nadu',
  severity: 'Moderate',
  area_description: 'Madurai district of Tamil Nadu',
  issuedAt: '2027-01-01T10:00:00+05:30',
  expiresAt: '2027-01-02T10:00:00+05:30',
}

describe('temple district mapping', () => {
  it('covers every temple on the site with a state and at least one district', () => {
    expect(TEMPLE_DISTRICTS).toHaveLength(TEMPLES.length)
    const ids = new Set(TEMPLE_DISTRICTS.map((entry) => entry.templeId))
    for (const temple of TEMPLES) {
      const mapping = templeDistrictFor(temple.id)
      expect(mapping, temple.id).toBeDefined()
      expect(mapping?.state).toBe(temple.state)
      expect(mapping?.districts.length, temple.id).toBeGreaterThan(0)
      expect(ids.has(temple.id)).toBe(true)
    }
  })
})

describe('SACHET feed parsing and matching', () => {
  it('reads the worker envelope and keeps only active alerts', () => {
    const feed = parseSachetFeed(
      {
        status: 'ok',
        stale: false,
        fetchedAtIST: '02 Jan 2027, 01:30 IST',
        data: [
          rudraprayag,
          { ...maduraiRain, expiresAt: '2026-12-31T10:00:00+05:30' },
          { ...maduraiRain, status: 'Cancel' },
        ],
      },
      NOW,
    )
    expect(feed?.alerts).toHaveLength(1)
    expect(feed?.alerts[0].headline).toContain('Rudraprayag')
    expect(feed?.fetchedAtIST).toBe('02 Jan 2027, 01:30 IST')
  })

  it('matches a district named in the official alert and ignores other districts in the same state', () => {
    const alert = parseSachetAlert(rudraprayag, NOW)!
    expect(alertMatchesTemple(alert, templeDistrictFor('kedarnath-badrinath')!)).toBe(true)
    expect(alertMatchesTemple(alert, templeDistrictFor('kashi')!)).toBe(false)
    const rain = parseSachetAlert(maduraiRain, NOW)!
    expect(alertsForTemple([rain], 'meenakshi')).toHaveLength(1)
    expect(alertsForTemple([rain], 'rameswaram')).toHaveLength(0)
  })

  it('matches a state-wide alert that names no other district', () => {
    const alert = parseSachetAlert(
      {
        id: 'kl-state',
        headline: 'Heavy rain warning for Kerala',
        areaDesc: 'Kerala',
        expires: '2027-01-03T00:00:00+05:30',
      },
      NOW,
    )!
    expect(alertsForTemple([alert], 'sabarimala')).toHaveLength(1)
    expect(alertsForTemple([alert], 'tirumala')).toHaveLength(0)
    expect(templesWithAlerts([alert]).map((entry) => entry.templeId).sort()).toEqual(
      ['guruvayur', 'padmanabhaswamy', 'sabarimala'].sort(),
    )
  })

  it('rejects a broken envelope instead of inventing alerts', () => {
    expect(parseSachetFeed({ status: 'error', data: [rudraprayag] }, NOW)).toBeNull()
    expect(parseSachetFeed({ status: 'ok' }, NOW)).toBeNull()
    expect(parseSachetAlert({ headline: '' }, NOW)).toBeNull()
  })
})

describe('SACHET alert UI', () => {
  it('renders nothing alarming before the feed returns, and keeps the source label ready', () => {
    const t = makeTranslator('en')
    const temple = getTemple('kedarnath-badrinath')!
    const html = renderToStaticMarkup(
      createElement(SachetProvider, null, createElement(SachetTempleNotice, { temple, locale: 'en', t })),
    )
    expect(html).toContain('aria-live="polite"')
    expect(html).not.toContain('Official alert for this area')
    const home = renderToStaticMarkup(
      createElement(SachetProvider, null, createElement(SachetHomeSummary, { locale: 'en', t, onOpenTemple: () => undefined })),
    )
    expect(home).toContain('aria-live="polite"')
    expect(renderToStaticMarkup(createElement(SachetCardFlag, { templeId: 'tirumala', t }))).toBe('')
  })
})
