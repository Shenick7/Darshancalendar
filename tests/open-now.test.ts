import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PUBLISHED_HOURS, hoursFor } from '../src/data/devotee'
import { openNow, type OpenNowInfo } from '../src/lib/hours'
import { TodayAtGlance } from '../src/components/Devotee'
import { getTemple } from '../src/data/temples'
import { makeTranslator } from '../src/i18n'
import { GUIDES } from '../src/data/guides'

/** A UTC instant from an IST wall time. */
function ist(y: number, mo: number, d: number, h: number, mi: number): Date {
  return new Date(Date.UTC(y, mo - 1, d, h, mi) - (5 * 60 + 30) * 60 * 1000)
}
function istHm(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date)
}
function at(id: string, when: Date): OpenNowInfo {
  return openNow(hoursFor(id)!, when)
}

describe('Open now uses only official timetables', () => {
  it('every timetable cites the same official page the temple guide cites for its timings', () => {
    for (const hours of PUBLISHED_HOURS) {
      const guide = GUIDES.find((g) => g.templeId === hours.templeId)
      expect(guide, hours.templeId).toBeTruthy()
      const urls = guide!.sections.flatMap((s) => s.sources.map((src) => src.url.replace(/^https:\/\/www\./, 'https://')))
      expect(urls, hours.templeId).toContain(hours.source.url.replace(/^https:\/\/www\./, 'https://'))
    }
  })

  it('never rests on a tourism portal, a news report or an unconfirmed site', () => {
    for (const hours of PUBLISHED_HOURS) {
      expect(['temple', 'government'], hours.templeId).toContain(hours.source.kind)
      expect(hours.source.url, hours.templeId).not.toMatch(/tourism|incredibleindia|utsav\.gov/i)
    }
    for (const id of ['guruvayur', 'mahakal', 'jagannath', 'khatu-shyam', 'padmanabhaswamy', 'srisailam', 'banke-bihari']) {
      expect(hoursFor(id), id).toBeUndefined()
    }
  })

  it('writes every time as 24-hour HH:MM', () => {
    const times = PUBLISHED_HOURS.flatMap((h) => [
      ...h.sessions.flatMap((s) => [s.open, s.close]),
      ...(h.events ?? []).flatMap((e) => [e.at, e.end ?? '00:00']),
      ...Object.values(h.days ?? {}).flatMap((d) => (d ? [...d.sessions.flatMap((s) => [s.open, s.close]), d.startsAt ?? '00:00'] : [])),
    ])
    for (const time of times) expect(time).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/)
  })
})

describe('Open now, in IST', () => {
  it('Kashi: open between aartis, closed during Bhog Aarti with the aarti named', () => {
    const morning = at('kashi', ist(2027, 1, 2, 4, 30))
    expect(morning.status.kind).toBe('open')
    if (morning.status.kind === 'open') expect(istHm(morning.status.until)).toBe('11:00')
    const bhog = at('kashi', ist(2027, 1, 2, 11, 30))
    expect(bhog.status).toMatchObject({ kind: 'closed', day: 'today' })
    if (bhog.status.kind === 'closed') expect(istHm(bhog.status.opens)).toBe('12:20')
    expect(bhog.nowEvent?.name).toBe('Bhog Aarti')
    const late = at('kashi', ist(2027, 1, 2, 23, 30))
    expect(late.status).toMatchObject({ kind: 'closed', day: 'tomorrow' })
    expect(late.nextEvent?.name).toBe('Mangala Aarti')
  })

  it('Tirumala: a window that runs past midnight stays open into the next day', () => {
    // 4 Jan 2027 is a Monday.
    expect(at('tirumala', ist(2027, 1, 4, 23, 0)).status.kind).toBe('open')
    const tuesdayEarly = at('tirumala', ist(2027, 1, 5, 0, 30))
    expect(tuesdayEarly.status.kind).toBe('open')
    if (tuesdayEarly.status.kind === 'open') expect(istHm(tuesdayEarly.status.until)).toBe('01:00')
    // Wednesday 00:30 is still Tuesday night's window.
    expect(at('tirumala', ist(2027, 1, 6, 0, 30)).status.kind).toBe('open')
  })

  it('Tirumala: on days TTD gives only a start time, we say so and never invent a closing time', () => {
    const wed = at('tirumala', ist(2027, 1, 6, 8, 0))
    expect(wed.status).toMatchObject({ kind: 'starts', started: false })
    if (wed.status.kind === 'starts') expect(istHm(wed.status.at)).toBe('09:30')
    expect(at('tirumala', ist(2027, 1, 6, 15, 0)).status).toMatchObject({ kind: 'starts', started: true })
    // Friday after 10 PM: Saturday lists only a start, so no "opens tomorrow at" guess.
    expect(at('tirumala', ist(2027, 1, 1, 22, 30)).status.kind).toBe('closed-unlisted')
    expect(at('tirumala', ist(2027, 1, 1, 20, 30)).status).toMatchObject({ kind: 'closed', day: 'today' })
  })

  it('Siddhivinayak: Tuesday is not listed in full, so we say check', () => {
    expect(at('siddhivinayak', ist(2027, 1, 5, 10, 0)).status).toEqual({ kind: 'check', reason: 'not-listed' })
    // Monday night after Shejaarti: Tuesday's hours are not listed, so no reopening time.
    expect(at('siddhivinayak', ist(2027, 1, 4, 22, 0)).status.kind).toBe('closed-unlisted')
    expect(at('siddhivinayak', ist(2027, 1, 6, 9, 0)).status.kind).toBe('open')
  })

  it('Shirdi: New Year’s Eve and Day say check, other days follow the timetable', () => {
    expect(at('shirdi', ist(2026, 12, 31, 10, 0)).status).toEqual({ kind: 'check', reason: 'special-day' })
    expect(at('shirdi', ist(2027, 1, 1, 10, 0)).status).toEqual({ kind: 'check', reason: 'special-day' })
    expect(at('shirdi', ist(2027, 1, 2, 10, 0)).status.kind).toBe('open')
  })

  it('Sabarimala: only inside the dates the season notice covers', () => {
    expect(at('sabarimala', ist(2026, 12, 30, 18, 0)).status).toEqual({ kind: 'check', reason: 'out-of-season' })
    expect(at('sabarimala', ist(2027, 1, 13, 12, 0)).status.kind).toBe('open')
    expect(at('sabarimala', ist(2027, 1, 13, 23, 30)).status.kind).toBe('closed-unlisted')
    expect(at('sabarimala', ist(2027, 1, 14, 10, 0)).status).toEqual({ kind: 'check', reason: 'out-of-season' })
  })

  it('Golden Temple: lists the next ritual and never says open or closed', () => {
    const info = at('golden-temple', ist(2026, 12, 31, 8, 0))
    expect(info.status).toEqual({ kind: 'programme' })
    expect(info.nextEvent?.name).toBe('Closing Hukamnama')
    expect(at('golden-temple', ist(2027, 3, 1, 8, 0)).status).toEqual({ kind: 'check', reason: 'out-of-season' })
  })

  it('Omkareshwar: Monday adds the palki at 4 PM', () => {
    expect(at('omkareshwar', ist(2027, 1, 4, 15, 59)).nextEvent?.name).toBe('Monday palki to Koti Tirth Ghat')
    expect(at('omkareshwar', ist(2027, 1, 5, 15, 59)).nextEvent?.name).toBe('Evening shringar (no darshan)')
  })

  it('works the same for a visitor whose clock is in another time zone', () => {
    // 23:00 UTC on 1 Jan = 4:30 AM IST on 2 Jan.
    expect(at('kashi', new Date(Date.UTC(2027, 0, 1, 23, 0))).status.kind).toBe('open')
  })
})

describe('Open now on the temple page', () => {
  const t = makeTranslator('en')
  const render = (id: string, now: Date) =>
    renderToStaticMarkup(createElement(TodayAtGlance, { temple: getTemple(id)!, now, locale: 'en', t }))

  it('shows status, the next aarti, today’s list and the source with its checked date', () => {
    const html = render('kashi', ist(2027, 1, 2, 18, 0))
    expect(html).toContain('Open now, until 7:00')
    expect(html).toContain('Next: Sapta Rishi Aarti at 7:00')
    expect(html).toContain('Today’s published timings')
    expect(html).toContain('Shri Kashi Vishwanath Temple Trust')
    expect(html).toContain('31 Dec 2026')
  })

  it('points to the trust where no official timetable is on file', () => {
    expect(render('guruvayur', ist(2027, 1, 2, 10, 0))).toContain('guruvayurdevaswom.in')
  })

  it('says check on a special day instead of open or closed', () => {
    const html = render('shirdi', ist(2026, 12, 31, 10, 0))
    expect(html).toContain('special hours')
    expect(html).not.toContain('Open now')
  })
})

