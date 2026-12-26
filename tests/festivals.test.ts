import { describe, expect, it } from 'vitest'
import { FESTIVALS, FESTIVALS_AWAITING, FESTIVAL_SOURCES } from '../src/data/festivals'
import { NATIONAL_FESTIVALS } from '../src/data/calendar'
import { TEMPLES } from '../src/data/temples'
import { en } from '../src/i18n/en'
import {
  buildFestivalIcs,
  daysUntilFestival,
  festivalGoogleUrl,
  groupFestivalsByMonth,
  upcomingFestivals,
} from '../src/lib/festivals'

const templeIds = new Set(TEMPLES.map((temple) => temple.id))
// 26 Dec 2026, 11:30 am IST
const NOW = new Date('2026-12-26T06:00:00Z')

describe('festival data', () => {
  it('every festival names real temples, a valid date and a source link', () => {
    for (const festival of FESTIVALS) {
      expect(festival.templeIds.length, festival.id).toBeGreaterThan(0)
      for (const id of festival.templeIds) expect(templeIds.has(id), `${festival.id} → ${id}`).toBe(true)
      expect(festival.start).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      if (festival.end) expect(festival.end >= festival.start, festival.id).toBe(true)
      const source = FESTIVAL_SOURCES[festival.sourceId]
      expect(source.url).toMatch(/^https:\/\//)
      expect(['expected', 'reported']).toContain(festival.trust)
    }
  })

  it('press sources are labelled Reported, never Expected or Confirmed', () => {
    for (const festival of FESTIVALS) {
      if (festival.sourceId.startsWith('press')) expect(festival.trust, festival.id).toBe('reported')
      else expect(festival.trust, festival.id).toBe('expected')
    }
  })

  it('awaiting festivals carry no date and point at a real temple', () => {
    for (const item of FESTIVALS_AWAITING) {
      expect(templeIds.has(item.templeId), item.id).toBe(true)
      expect(item).not.toHaveProperty('start')
    }
  })

  it('every festival and source has an English string', () => {
    for (const festival of FESTIVALS) {
      expect(en).toHaveProperty(`festName_${festival.id}`)
      expect(en[`festName_${festival.id}` as keyof typeof en]).toBe(festival.name)
    }
    for (const item of FESTIVALS_AWAITING) expect(en[`festAwait_${item.id}` as keyof typeof en]).toBe(item.name)
    for (const id of Object.keys(FESTIVAL_SOURCES)) expect(en).toHaveProperty(`festSrc_${id}`)
  })

  it('agrees with the crowd calendar on shared 2027 dates (same government list)', () => {
    const holi = NATIONAL_FESTIVALS.find((item) => item.name === 'Holi' && item.date.startsWith('2027'))
    const janmashtami = NATIONAL_FESTIVALS.find((item) => item.name === 'Krishna Janmashtami' && item.date.startsWith('2027'))
    expect(holi?.date).toBe(FESTIVALS.find((f) => f.id === 'holi')?.end)
    expect(janmashtami?.date).toBe(FESTIVALS.find((f) => f.id === 'janmashtami')?.start)
  })
})

describe('upcoming festivals', () => {
  it('lists the next 12 months soonest first and drops past days (IST)', () => {
    const list = upcomingFestivals(NOW)
    expect(list[0].id).toBe('sabarimalaReopen')
    expect(list.map((f) => f.start)).toEqual([...list.map((f) => f.start)].sort())
    const later = upcomingFestivals(new Date('2027-01-15T00:00:00Z'))
    expect(later.some((f) => f.id === 'makaravilakku')).toBe(false)
  })

  it('a multi-day festival stays listed until its last day', () => {
    const onDay2 = upcomingFestivals(new Date('2027-03-23T05:00:00Z'))
    expect(onDay2.some((f) => f.id === 'holi')).toBe(true)
    expect(daysUntilFestival(FESTIVALS.find((f) => f.id === 'holi')!, new Date('2027-03-23T05:00:00Z'))).toBe(0)
  })

  it('filters by temple', () => {
    const ayodhya = upcomingFestivals(NOW, { templeId: 'ayodhya' })
    expect(ayodhya.map((f) => f.id)).toEqual(['ramNavami', 'diwali'])
  })

  it('counts days to the IST calendar day, not the UTC one', () => {
    // 25 Dec 2026, 11:00 pm IST (still 25 Dec in IST; 17:30 UTC)
    const late = new Date('2026-12-25T17:30:00Z')
    expect(daysUntilFestival({ start: '2026-12-30' }, late)).toBe(5)
    // 26 Dec 2026, 12:30 am IST (25 Dec in UTC)
    const afterMidnight = new Date('2026-12-25T19:00:00Z')
    expect(daysUntilFestival({ start: '2026-12-30' }, afterMidnight)).toBe(4)
  })

  it('groups by month in order', () => {
    const groups = groupFestivalsByMonth(upcomingFestivals(NOW))
    expect(groups[0].key).toBe('2026-12')
    expect(groups.map((g) => g.key)).toEqual([...new Set(groups.map((g) => g.key))])
  })
})

describe('festival calendar file', () => {
  const holi = FESTIVALS.find((f) => f.id === 'holi')!
  const text = { summary: 'Expected: Holika Dahan and Holi (Banke Bihari)', lines: ['Queues rise.', 'Confirm the date.'] }

  it('is an all-day event whose end is the day after the last day', () => {
    const ics = buildFestivalIcs(holi, text, NOW)
    expect(ics).toContain('DTSTART;VALUE=DATE:20270322')
    expect(ics).toContain('DTEND;VALUE=DATE:20270324')
    expect(ics).toContain('SUMMARY:Expected: Holika Dahan and Holi (Banke Bihari)')
    expect(ics).toMatch(/\r\n$/)
    expect(ics.split('\r\n').every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true)
  })

  it('Google Calendar link uses all-day dates', () => {
    const url = new URL(festivalGoogleUrl(holi, text))
    expect(url.searchParams.get('dates')).toBe('20270322/20270324')
    expect(url.searchParams.get('details')).toContain(FESTIVAL_SOURCES.dopt2027.url)
  })
})
