import { describe, expect, it } from 'vitest'
import { SITE_URL } from '../src/lib/site'
import { FESTIVALS, FESTIVALS_AWAITING, FESTIVAL_SOURCES } from '../src/data/festivals'
import { NATIONAL_FESTIVALS } from '../src/data/calendar'
import { TEMPLES } from '../src/data/temples'
import { en } from '../src/i18n/en'
import { daysUntilFestival, groupFestivalsByMonth, upcomingFestivals } from '../src/lib/festivals'
import { buildFestivalIcs, festivalGoogleUrl } from '../src/lib/festivalIcs'
import { festivalIcsPath, festivalsPagePath } from '../src/lib/site'
import { festivalIcsPath as prerenderIcsPath, festivalsPath as prerenderPagePath, renderFestivalsPage } from '../scripts/prerender.mjs'
import { ta } from '../src/i18n/ta'
import { namesTa } from '../src/i18n/names-ta'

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
      expect(['confirmed', 'expected', 'reported']).toContain(festival.trust)
    }
  })

  it('press sources read Reported, the temple\'s own calendar Confirmed, government lists Expected', () => {
    const templeOwn = new Set(['bihariji'])
    for (const festival of FESTIVALS) {
      if (festival.sourceId.startsWith('press')) expect(festival.trust, festival.id).toBe('reported')
      else if (templeOwn.has(festival.sourceId)) expect(festival.trust, festival.id).toBe('confirmed')
      else expect(festival.trust, festival.id).toBe('expected')
    }
  })

  it('Holi sits inside Banke Bihari\'s own crowd window; Makaravilakku stays 14 Jan', () => {
    const holi = FESTIVALS.find((f) => f.id === 'holi')!
    const window = TEMPLES.find((t) => t.id === 'banke-bihari')!.peakFestivals.find((p) => p.name.startsWith('Holi'))!
    expect(holi.start >= window.start && (holi.end ?? holi.start) <= window.end).toBe(true)
    const makara = FESTIVALS.find((f) => f.id === 'makaravilakku')!
    expect(makara.start).toBe('2027-01-14')
  })

  it('dates the 2027 festivals that two panchang sources agree on, and leaves the rest awaiting', () => {
    const dated = Object.fromEntries(FESTIVALS.map((f) => [f.id, f.start]))
    expect(dated.tirumalaRathaSaptami).toBe('2027-02-13')
    expect(dated.khatuPhalgunMela).toBe('2027-03-18')
    expect(dated.painkuni).toBe('2027-03-22')
    expect(dated.chithirai).toBe('2027-04-20')
    expect(dated.palitanaKartikPurnima).toBe('2027-11-14')
    expect(dated.guruvayurEkadasi).toBe('2027-12-09')
    expect(FESTIVALS_AWAITING.map((item) => item.id).sort()).toEqual([
      'amarnathYatra',
      'ambubachi',
      'ayodhyaPratishtha',
      'kedarnathOpening',
      'tirumalaBrahmotsavam',
      'tirumalaVaikuntaEkadasi',
    ])
    expect(FESTIVALS_AWAITING.find((item) => item.id === 'tirumalaVaikuntaEkadasi')?.name).toContain('none in calendar year 2027')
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
    // National list (DoPT) has Holi on 23 Mar; Banke Bihari's own calendar ends its Holi on Dhulendi, 22 Mar.
    expect(holi?.date).toBe('2027-03-23')
    expect(janmashtami?.date).toBe(FESTIVALS.find((f) => f.id === 'janmashtami')?.start)
  })
})

describe('upcoming festivals', () => {
  it('lists the next 12 months soonest first and drops past days (IST)', () => {
    const list = upcomingFestivals(NOW)
    expect(list[0].id).toBe('makaravilakku')
    expect(list.map((f) => f.start)).toEqual([...list.map((f) => f.start)].sort())
    const later = upcomingFestivals(new Date('2027-01-15T00:00:00Z'))
    expect(later.some((f) => f.id === 'makaravilakku')).toBe(false)
  })

  it('a multi-day festival stays listed until its last day', () => {
    const onDay2 = upcomingFestivals(new Date('2027-10-07T05:00:00Z'))
    expect(onDay2.some((f) => f.id === 'navratri')).toBe(true)
    expect(daysUntilFestival(FESTIVALS.find((f) => f.id === 'navratri')!, new Date('2027-10-07T05:00:00Z'))).toBe(0)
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
    expect(groups[0].key).toBe('2027-01')
    expect(groups.map((g) => g.key)).toEqual([...new Set(groups.map((g) => g.key))])
  })
})

describe('festival calendar file', () => {
  const holi = FESTIVALS.find((f) => f.id === 'holi')!
  const text = { summary: 'Confirmed: Holi at Banke Bihari', lines: ['Queues rise.', 'Confirm the date.'] }

  it('is an all-day event whose end is the day after the last day', () => {
    const ics = buildFestivalIcs(holi, FESTIVAL_SOURCES.bihariji, text, `${SITE_URL}`, NOW)
    expect(ics).toContain('DTSTART;VALUE=DATE:20270318')
    expect(ics).toContain('DTEND;VALUE=DATE:20270323')
    expect(ics).toContain('SUMMARY:Confirmed: Holi at Banke Bihari')
    expect(ics).toMatch(/\r\n$/)
    expect(ics.split('\r\n').every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true)
  })

  it('Google Calendar link uses all-day dates', () => {
    const url = new URL(festivalGoogleUrl(holi, FESTIVAL_SOURCES.bihariji, text))
    expect(url.searchParams.get('dates')).toBe('20270318/20270323')
    expect(url.searchParams.get('details')).toContain(FESTIVAL_SOURCES.bihariji.url)
  })
})

describe('full festival page (prerendered)', () => {
  const base = { festivals: FESTIVALS, awaiting: FESTIVALS_AWAITING, sources: FESTIVAL_SOURCES, temples: TEMPLES, reviewedOn: '2026-12-26', googleUrl: festivalGoogleUrl, now: NOW }

  it('app and prerender agree on paths', () => {
    for (const locale of ['en', 'ta']) {
      expect(festivalsPagePath(locale)).toBe(prerenderPagePath(locale))
      expect(festivalIcsPath('holi', locale)).toBe(prerenderIcsPath('holi', locale))
    }
  })

  it('lists every upcoming festival once with status, source and calendar links; explains Expected once', () => {
    const html = renderFestivalsPage({ ...base, locale: 'en', dict: en })
    expect(html.match(/<li class="fest"/g)).toHaveLength(FESTIVALS.length)
    expect(html.split(en.festExpectedNote).length - 1).toBe(1)
    expect(html).not.toContain(en.festRushNote)
    for (const festival of FESTIVALS) {
      expect(html).toContain(FESTIVAL_SOURCES[festival.sourceId].url.replaceAll('&', '&amp;'))
      expect(html).toContain(`/calendar/festivals/${festival.id}.ics`)
    }
    for (const item of FESTIVALS_AWAITING) expect(html).toContain(item.name)
    expect(html).toContain('<script src="/festivals.js" defer></script>')
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/festivals/">`)
  })

  it('drops festivals already over at build time', () => {
    const html = renderFestivalsPage({ ...base, locale: 'en', dict: en, now: new Date('2027-01-20T00:00:00Z') })
    expect(html).not.toContain('data-end="2026-12-30"')
    expect(html).toContain('data-end="2027-04-15"')
  })

  it('Tamil page uses Tamil names and keeps the English festival name for matching notices', () => {
    const html = renderFestivalsPage({ ...base, locale: 'ta', dict: ta, names: namesTa })
    expect(html).toContain('<html lang="ta">')
    expect(html).toContain(ta.festName_ramNavami)
    expect(html).toContain('<p class="orig-name" lang="en">Ram Navami</p>')
    expect(html).toContain('/calendar/ta/festivals/ramNavami.ics')
  })
})
