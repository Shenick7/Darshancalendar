import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { EKADASHI, NATIONAL_FESTIVALS, PURNIMA, SANKASHTI } from '../src/data/calendar'
import type { Locale, LocaleProse } from '../src/i18n'
import { loadLocale, localizeReason, proseTemplate, templeProse } from '../src/i18n'
import { proseTa } from '../src/i18n/prose-ta'
import { proseTe } from '../src/i18n/prose-te'
import { proseHi } from '../src/i18n/prose-hi'
import { proseKn } from '../src/i18n/prose-kn'
import { proseMr } from '../src/i18n/prose-mr'
import { proseBn } from '../src/i18n/prose-bn'
import { buildQuotaIcs } from '../src/lib/ics'
import { upcomingForTemple } from '../src/lib/quota'
import { getTemple } from '../src/data/temples'

const LOCALES: Array<{ code: Locale; prose: LocaleProse; script: RegExp }> = [
  { code: 'ta', prose: proseTa, script: /[\u0B80-\u0BFF]/ },
  { code: 'te', prose: proseTe, script: /[\u0C00-\u0C7F]/ },
  { code: 'hi', prose: proseHi, script: /[\u0900-\u097F]/ },
  { code: 'kn', prose: proseKn, script: /[\u0C80-\u0CFF]/ },
  { code: 'mr', prose: proseMr, script: /[\u0900-\u097F]/ },
  { code: 'bn', prose: proseBn, script: /[\u0980-\u09FF]/ },
]

const FIELDS = [
  'officialNote',
  'summary',
  'dressCode',
  'idProof',
  'lockerRules',
  'darshanTimings',
  'nearestRail',
  'nearestAirport',
  'freeDarshan',
  'bookingNotes',
  'crowdNotes',
] as const

const TEMPLATE_KEYS = [
  'shareTitle', 'shareNext', 'shareVerbCheck', 'shareVerbExpected', 'shareNotConfirmed', 'shareBookOnly',
  'shareReminders', 'shareOpening', 'shareFallback', 'shareShort', 'icsPrefixCheck',
  'icsPrefixExpected', 'icsPrefixReported', 'icsPrefixConfirmed', 'icsReportedDescription',
  'icsConfirmedDescription', 'icsSourceLink', 'guideSourceLink', 'icsCheckDescription', 'feedDescription', 'proseNote',
  'icsExpectedDescription', 'icsBookOnly', 'icsReminder', 'icsAlarmDay', 'icsAlarm15',
  'gcalCheck', 'guideTitle', 'guideDescription', 'guideKicker', 'guideHome', 'guideAll',
  'guidePlanner', 'guideQuotaStatus', 'guideBeforeYouGo', 'guideFreeDarshan',
  'guideBookingNotes', 'guideCrowdNotes', 'guidePeakFestivals', 'guideChecklist',
  'guideStatus', 'guideSource', 'guideFestivalLine', 'guideFestivalLineDay', 'guideFestivalNote', 'guideReviewed',
  'guideBookOnly', 'guideListedSite', 'guideDisclaimer', 'guideIndexTitle',
  'guideIndexHeading', 'guideIndexBody', 'statusCheck', 'statusPassed',
  'statusExpectedFixed', 'statusExpected', 'cadenceCheck', 'cadenceMonthly',
  'cadenceMonthStart', 'cadenceDaily', 'cadenceDaysAhead', 'cadenceFixed',
  'crowdCalm', 'crowdModerate', 'crowdHigh', 'crowdExtreme', 'crowdClosed',
]

const digits = (text: string) => text.match(/\d+(?:[.:]\d+)?/g) ?? []
const placeholders = (text: string) => (text.match(/\{[a-zA-Z]+\}/g) ?? []).sort()

/** Latin leftovers allowed: brand, domains, station codes, acronyms, product names. */
const LATIN_OK =
  /^(Darshan|Slot|IST|TTD|SRIVANI|SSD|UPI|ID|QR|SED|SGPC|HR&CE|HR|CE|Aadhaar|WhatsApp|Google|Calendar|e|dip|Dip|Virtual|Q|X|TPTY|RU|TIR|AM|PM|Nov|Dec|Apr|www|[a-z0-9-]+\.(in|org|gov|com|app)|ap|gov|in|org|com)$/

function latinLeftovers(text: string): string[] {
  const withoutUrls = text.replace(/https?:\/\/\S+/g, ' ').replace(/\b[\w-]+(?:\.[\w-]+)+\b/g, ' ')
  return (withoutUrls.match(/[A-Za-z][A-Za-z&-]*/g) ?? []).map((w) => w.replace(/-+$/, '')).filter((w) => !LATIN_OK.test(w) && !/^[A-Z]{2,5}$/.test(w))
}

describe('temple prose overlays', () => {
  it.each(LOCALES)('$code covers every temple, field and checklist item', ({ prose, script }) => {
    expect(Object.keys(prose.temples).sort()).toEqual(TEMPLES.map((t) => t.id).sort())
    for (const temple of TEMPLES) {
      const overlay = prose.temples[temple.id]
      for (const field of FIELDS) {
        const value = overlay[field]
        expect(value, `${temple.id}.${field}`).toBeTruthy()
        expect(script.test(value), `${temple.id}.${field} script`).toBe(true)
        expect(digits(value), `${temple.id}.${field} digits`).toEqual(digits(temple[field]))
        expect(latinLeftovers(value), `${temple.id}.${field} latin: ${latinLeftovers(value)}`).toEqual([])
      }
      expect(overlay.checklist).toHaveLength(temple.checklist.length)
      overlay.checklist.forEach((item, i) => {
        expect(script.test(item), `${temple.id}.checklist[${i}] script`).toBe(true)
        expect(digits(item)).toEqual(digits(temple.checklist[i]))
        expect(latinLeftovers(item), `${temple.id}.checklist[${i}] latin`).toEqual([])
      })
    }
  })

  it.each(LOCALES)('$code covers sources, festivals, calendar names, crowd reasons, templates', ({ prose, script }) => {
    const sources = [...new Set(TEMPLES.flatMap((t) => t.quotas.map((q) => q.source).filter(Boolean)))] as string[]
    for (const source of sources) {
      expect(prose.quotaSources[source], source).toBeTruthy()
      expect(script.test(prose.quotaSources[source])).toBe(true)
      expect(digits(prose.quotaSources[source])).toEqual(digits(source))
    }
    const festivals = [...new Set(TEMPLES.flatMap((t) => t.peakFestivals.map((f) => f.name)))]
    for (const name of festivals) {
      expect(prose.festivalNames[name], name).toBeTruthy()
      expect(script.test(prose.festivalNames[name]), name).toBe(true)
      expect(digits(prose.festivalNames[name]), name).toEqual(digits(name))
    }
    const calendar = [...new Set([...EKADASHI, ...PURNIMA, ...NATIONAL_FESTIVALS, ...SANKASHTI].map((x) => x.name))]
    for (const name of calendar) {
      expect(prose.calendarNames[name], name).toBeTruthy()
      expect(script.test(prose.calendarNames[name]), name).toBe(true)
    }
    expect(Object.keys(prose.crowdReasons)).toHaveLength(9)
    for (const [english, value] of Object.entries(prose.crowdReasons)) {
      expect(script.test(value), english).toBe(true)
      expect(digits(value), english).toEqual(digits(english))
    }
    expect(Object.keys(prose.templates).sort()).toEqual([...TEMPLATE_KEYS].sort())
    for (const [key, value] of Object.entries(prose.templates)) {
      expect(value, key).toBeTruthy()
      expect(script.test(value), `${key} script`).toBe(true)
    }
  })

  it('template placeholders survive translation', async () => {
    const source = (await import('../src/i18n/prose-ta')).proseTa
    for (const { prose } of LOCALES) {
      for (const key of TEMPLATE_KEYS) {
        expect(placeholders(prose.templates[key]), key).toEqual(placeholders(source.templates[key]))
      }
    }
  })

  it('localized ICS is valid UTF-8, byte-folded, in-language', async () => {
    await loadLocale('ta')
    const temple = getTemple('tirumala')!
    const quota = upcomingForTemple(temple, new Date('2026-12-26T00:00:00+05:30'))[0]
    const ics = buildQuotaIcs(quota, new Date('2026-12-26T00:00:00Z'), 'ta')
    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('DTSTART:')
    expect(/[\u0B80-\u0BFF]/.test(ics)).toBe(true)
    for (const line of ics.split('\r\n')) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    }
    expect(templeProse('ta', temple, 'summary')).toBe(proseTa.temples.tirumala.summary)
    expect(localizeReason('ta', 'Saturday weekend rush')).toBe(proseTa.crowdReasons['Saturday weekend rush'])
    expect(proseTemplate('ta', 'shareTitle', { temple: 'X' }, 'en')).toContain('X')
  })
})

describe('dress text agrees with the checked dress rules', () => {
  // Garments the checked rules for these temples do not list. Older prose named them, and a
  // pilgrim reading it could arrive in clothes the temple turns away.
  const NOT_IN_RULE = [
    /kurta/i, /salwar/i, /dupatta/i,
    /குர்தா/, /சல்வார்/, /துப்பட்டா/,
    /కుర్తా/, /సల్వార్/, /దుపట్టా/,
    /कुर्ता/, /सलवार/, /दुपट्टा/,
    /ಕುರ್ತಾ/, /ಸಲ್ವಾರ್/, /ದುಪಟ್ಟಾ/,
    /কুর্তা/, /সালোয়ার/, /সালওয়ার/, /ওড়না/,
  ]
  const checked = ['tirumala', 'padmanabhaswamy', 'guruvayur']

  it('English and every regional dress line for temples with a checked rule names no garment outside the rule', () => {
    for (const id of checked) {
      const english = getTemple(id)!.dressCode
      for (const word of NOT_IN_RULE) expect(english, `${id} en`).not.toMatch(word)
      for (const { code, prose } of LOCALES) {
        const text = prose.temples[id]?.dressCode ?? ''
        expect(text, `${id} ${code}`).toMatch(/\S/)
        for (const word of NOT_IN_RULE) expect(text, `${id} ${code}`).not.toMatch(word)
      }
    }
  })

  it('Tirumala dress line names the darshans the TTD rule covers, in every language', () => {
    expect(getTemple('tirumala')!.dressCode).toMatch(/₹300/)
    for (const { code, prose } of LOCALES) expect(prose.temples.tirumala?.dressCode, code).toMatch(/₹300/)
  })
})
