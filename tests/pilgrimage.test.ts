import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import { bookingForVisit, buildItinerary, decodePlan, encodePlan, sanitizeInput, todayIso } from '../src/lib/pilgrimage'

const now = istWallTimeToUtc(2026, 12, 25, 18, 0)
const tirumala = TEMPLES[0]

describe('pilgrimage planner', () => {
  it('works out when to book a Tirumala visit from the quota rule, in IST', () => {
    const sed = tirumala.quotas.find((rule) => rule.id === 'ttd-sed')!
    const step = bookingForVisit(sed, '2027-04-10', now)
    expect(step.opensAt?.toISOString()).toBe('2027-01-24T04:30:00.000Z')
    expect(step.passed).toBe(false)
    expect(step.opensLabel).toContain('Expected, not confirmed:')
    expect(step.opensLabel).toContain('April 2027')
    const past = bookingForVisit(sed, '2027-02-10', now)
    expect(past.passed).toBe(true)
    expect(past.opensLabel.startsWith('Opened')).toBe(true)
  })

  it('never invents a date for undated rules', () => {
    const ayodhya = TEMPLES.find((temple) => temple.id === 'ayodhya')!
    const step = bookingForVisit(ayodhya.quotas.find((rule) => rule.status === 'check')!, '2027-03-01', now)
    expect(step.opensAt).toBeNull()
    expect(step.opensLabel).toContain('Awaiting official announcement')
  })

  it('orders multi-temple trips by date and adds honest senior, accessibility and stay notes', () => {
    const stops = buildItinerary(
      {
        stops: [
          { templeId: 'kashi', date: '2027-03-12' },
          { templeId: 'tirumala', date: '2027-03-02' },
        ],
        adults: 2,
        children: 1,
        seniors: 1,
        transport: 'flight',
        needsStay: true,
        accessibility: true,
      },
      TEMPLES,
      now,
    )
    expect(stops.map((stop) => stop.temple.id)).toEqual(['tirumala', 'kashi'])
    expect(stops[0].dateLabel).toBe('Tuesday, 2 March 2027')
    expect(stops[0].travel).toContain(tirumala.nearestAirport)
    expect(stops[0].documents[0].startsWith('3 × ')).toBe(true)
    expect(stops[0].notes.join(' ')).toContain('Senior Citizens / Differently Abled darshan')
    expect(stops[0].notes.join(' ')).toContain('Tirumala & Tirupati Accommodation')
    expect(stops[1].notes.join(' ')).toContain('no verified senior-citizen facility details')
    expect(stops[1].notes.join(' ')).toContain('no verified accessibility information')
    expect(stops[1].documents.join(' ')).toContain('Children (1)')
  })

  it('round-trips a shareable plan link and rejects tampered input', () => {
    const input = sanitizeInput(
      { stops: [{ templeId: 'tirumala', date: '2027-04-10' }], adults: 3, children: 0, seniors: 2, transport: 'road', needsStay: false, accessibility: true },
      TEMPLES,
    )
    expect(decodePlan(encodePlan(input), TEMPLES)).toEqual(input)
    expect(decodePlan('%%%not-base64', TEMPLES)).toBeNull()
    const dirty = sanitizeInput({ stops: [{ templeId: 'fake', date: '2027-01-01' }, { templeId: 'kashi', date: 'x' }], adults: -4, seniors: 999, transport: 'jet' }, TEMPLES)
    expect(dirty.stops).toEqual([])
    expect(dirty.adults).toBe(0)
    expect(dirty.seniors).toBe(20)
    expect(dirty.transport).toBe('train')
  })

  it('reads today in IST, not UTC', () => {
    expect(todayIso(new Date('2026-12-25T19:00:00Z'))).toBe('2026-12-26')
  })
})
