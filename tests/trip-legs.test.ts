import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { RAIL_BOOKING, SHRINE_TRANSPORT, STATE_BUS, STATE_BUS_UNCONFIRMED } from '../src/data/transport'
import { FESTIVALS } from '../src/data/festivals'
import { defaultInput } from '../src/lib/pilgrimage'
import {
  buildTripIcs,
  exportPlanFile,
  festivalsNear,
  importPlanFile,
  moveStop,
  orderedStops,
  tripLegs,
} from '../src/lib/tripLegs'

const temple = (id: string) => TEMPLES.find((t) => t.id === id)!

describe('official transport links', () => {
  const all = [RAIL_BOOKING, ...Object.values(STATE_BUS), ...Object.values(SHRINE_TRANSPORT).flat()].filter((l) => l !== undefined)

  it('are https, match their domain, and say where they were checked', () => {
    for (const link of all) {
      const url = new URL(link.url)
      expect(url.protocol, link.id).toBe('https:')
      expect(url.hostname === link.domain || url.hostname.endsWith(`.${link.domain}`), `${link.id} ${url.hostname}`).toBe(true)
      expect(link.checkedVia.length, link.id).toBeGreaterThan(10)
    }
    expect(new Set(all.map((l) => l.id)).size).toBe(all.length)
  })

  it('never point at ticket resellers', () => {
    for (const link of all) expect(link.url).not.toMatch(/redbus|makemytrip|goibibo|abhibus|paytm|ixigo|railyatri|confirmtkt/i)
  })

  it('every state with a temple is either linked or listed as unconfirmed', () => {
    for (const t of TEMPLES) {
      expect(Boolean(STATE_BUS[t.state]) || STATE_BUS_UNCONFIRMED.includes(t.state), t.state).toBe(true)
    }
    for (const id of Object.keys(SHRINE_TRANSPORT)) expect(TEMPLES.some((t) => t.id === id), id).toBe(true)
  })
})

describe('trip order', () => {
  const stops = [
    { templeId: 'rameswaram', date: '2027-03-12' },
    { templeId: 'meenakshi', date: '2027-03-10' },
    { templeId: 'tirumala', date: '2027-03-15' },
  ]

  it('orders stops by date', () => {
    expect(orderedStops(stops).map((s) => s.templeId)).toEqual(['meenakshi', 'rameswaram', 'tirumala'])
  })

  it('moving a stop swaps temples and keeps the chosen dates', () => {
    const moved = moveStop(stops, 2, -1)
    expect(moved).toEqual([
      { templeId: 'meenakshi', date: '2027-03-10' },
      { templeId: 'tirumala', date: '2027-03-12' },
      { templeId: 'rameswaram', date: '2027-03-15' },
    ])
    expect(moveStop(stops, 0, -1)).toEqual(orderedStops(stops))
    expect(moveStop(stops, 2, 1)).toEqual(orderedStops(stops))
  })
})

describe('trip legs', () => {
  it('gives IRCTC on every leg, state buses at both ends, the shrine’s own service and no times or fares', () => {
    const legs = tripLegs(
      [
        { templeId: 'srisailam', date: '2027-03-12' },
        { templeId: 'tirumala', date: '2027-03-10' },
        { templeId: 'padmanabhaswamy', date: '2027-03-15' },
      ],
      TEMPLES,
    )
    expect(legs.map((l) => l.to.id)).toEqual(['tirumala', 'srisailam', 'padmanabhaswamy'])
    expect(legs[0].from).toBeNull()
    expect(legs[0].daysAfter).toBeNull()
    expect(legs[1].daysAfter).toBe(2)
    expect(legs[2].daysAfter).toBe(3)
    for (const leg of legs) expect(leg.links[0].id).toBe('irctc')
    expect(legs[1].links.map((l) => l.id)).toEqual(['irctc', 'apsrtc', 'apsrtc-srisailam'])
    expect(legs[2].links.map((l) => l.id)).toEqual(['irctc', 'apsrtc', 'ksrtc-kerala'])
    for (const leg of legs) for (const link of leg.links) expect(Object.keys(link).sort()).toEqual(['checkedVia', 'domain', 'id', 'kind', 'name', 'url'])
  })

  it('says when a state bus site is not confirmed instead of guessing', () => {
    const [leg] = tripLegs([{ templeId: 'meenakshi', date: '2027-03-10' }], TEMPLES)
    expect(leg.links.map((l) => l.id)).toEqual(['irctc'])
    expect(leg.busUnconfirmed).toEqual(['Tamil Nadu'])
  })

  it('adds the helicopter page for Kedarnath', () => {
    const [leg] = tripLegs([{ templeId: 'kedarnath-badrinath', date: '2027-05-20' }], TEMPLES)
    expect(leg.links.map((l) => l.id)).toEqual(['irctc', 'utc', 'heliyatra'])
  })
})

describe('festivals beside the visit date', () => {
  it('flags a festival on the day and one a few days away', () => {
    const shivaratri = FESTIVALS.find((f) => f.id === 'mahaShivaratri')!
    expect(festivalsNear('kashi', shivaratri.start)).toEqual([{ festival: shivaratri, onDay: true }])
    const near = festivalsNear('kashi', '2027-03-04')
    expect(near).toHaveLength(1)
    expect(near[0].onDay).toBe(false)
    expect(festivalsNear('kashi', '2027-03-20')).toEqual([])
    expect(festivalsNear('tirumala', shivaratri.start)).toEqual([])
  })

  it('counts every day of a festival that runs several days', () => {
    expect(festivalsNear('banke-bihari', '2027-03-20').map((n) => [n.festival.id, n.onDay])).toEqual([['holi', true]])
  })
})

describe('calendar file', () => {
  it('makes one all-day event per visit, with the official site', () => {
    const ics = buildTripIcs(
      [
        { temple: temple('mahakal'), date: '2027-03-10', text: { summary: 'Darshan visit: Mahakal', description: 'Book on the official site' } },
        { temple: temple('omkareshwar'), date: '2027-03-31', text: { summary: 'Darshan visit: Omkareshwar', description: 'x' } },
      ],
      new Date('2027-01-01T00:00:00Z'),
    )
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(ics).toContain('DTSTART;VALUE=DATE:20270310')
    expect(ics).toContain('DTEND;VALUE=DATE:20270311')
    expect(ics).toContain('DTEND;VALUE=DATE:20270401')
    expect(ics).toContain(`URL:${temple('mahakal').officialUrl}`)
    expect(ics).not.toMatch(/VALARM/)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
})

describe('plan file', () => {
  it('round-trips and refuses other files', () => {
    const input = { ...defaultInput(), stops: [{ templeId: 'kashi', date: '2027-03-06' }], seniors: 2 }
    const text = exportPlanFile(input, new Date('2027-01-01T00:00:00Z'))
    expect(importPlanFile(text, TEMPLES)).toEqual(input)
    expect(importPlanFile('{"kind":"darshanslot-bookings","plan":{}}', TEMPLES)).toBeNull()
    expect(importPlanFile('not json', TEMPLES)).toBeNull()
  })

  it('drops unknown temples and bad dates from a file', () => {
    const text = JSON.stringify({ kind: 'darshanslot-trip-plan', version: 1, plan: { stops: [{ templeId: 'nowhere', date: '2027-01-01' }, { templeId: 'kashi', date: 'soon' }, { templeId: 'kashi', date: '2027-02-02' }] } })
    expect(importPlanFile(text, TEMPLES)?.stops).toEqual([{ templeId: 'kashi', date: '2027-02-02' }])
  })
})

describe('adding from a temple sheet', () => {
  it('adds once, refuses a duplicate and stops at the limit', async () => {
    const { addToTrip } = await import('../src/lib/tripStore')
    const { MAX_STOPS } = await import('../src/lib/pilgrimage')
    let input = defaultInput()
    const first = addToTrip(input, 'kashi', '2027-03-06', TEMPLES)
    expect(first.result).toBe('added')
    input = first.input
    expect(addToTrip(input, 'kashi', '2027-03-06', TEMPLES).result).toBe('already')
    const ids = ['ayodhya', 'mahakal', 'omkareshwar', 'somnath']
    for (const id of ids) input = addToTrip(input, id, '2027-03-07', TEMPLES).input
    expect(input.stops).toHaveLength(MAX_STOPS)
    expect(addToTrip(input, 'dwarka', '2027-03-09', TEMPLES).result).toBe('full')
  })

  it('a shared trip link opens on My Yatra', async () => {
    const { viewFromHash } = await import('../src/lib/views')
    expect(viewFromHash('#trip=abc')).toBe('yatra')
    expect(viewFromHash('#/yatra?trip=abc')).toBe('yatra')
    expect(viewFromHash('#/calendar')).toBe('calendar')
  })
})
