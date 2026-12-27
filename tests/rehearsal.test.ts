import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { upcomingForTemple } from '../src/lib/quota'
import {
  READY_ITEMS,
  parseReady,
  pickQuota,
  practiceSeconds,
  rehearsalQuotas,
  toggleReady,
} from '../src/lib/rehearsal'
import { en } from '../src/i18n/en'

const now = new Date('2026-12-27T04:30:00Z')

describe('booking-day rehearsal', () => {
  it('keeps only dated openings, so daily checks get no rehearsal', () => {
    for (const temple of TEMPLES) {
      for (const quota of rehearsalQuotas(upcomingForTemple(temple, now))) {
        expect(quota.kind).toBe('expected-quota')
      }
    }
    const tirumala = TEMPLES.find((t) => t.id === 'tirumala')!
    expect(rehearsalQuotas(upcomingForTemple(tirumala, now)).length).toBeGreaterThan(1)
  })

  it('picks the chosen quota, or the next one when none is chosen', () => {
    const tirumala = TEMPLES.find((t) => t.id === 'tirumala')!
    const dated = rehearsalQuotas(upcomingForTemple(tirumala, now))
    expect(pickQuota(dated, '')?.ruleId).toBe(dated[0].ruleId)
    expect(pickQuota(dated, dated[1].ruleId)?.ruleId).toBe(dated[1].ruleId)
    expect(pickQuota(dated, 'not-a-rule')?.ruleId).toBe(dated[0].ruleId)
    expect(pickQuota([], '')).toBeUndefined()
  })

  it('reads saved ticks safely and keeps their order', () => {
    expect(parseReady(null)).toEqual([])
    expect(parseReady('not json')).toEqual([])
    expect(parseReady('{"a":1}')).toEqual([])
    expect(parseReady('["pay","bogus","account"]')).toEqual(['account', 'pay'])
  })

  it('ticks and unticks items', () => {
    const one = toggleReady([], 'phone')
    expect(one).toEqual(['phone'])
    const two = toggleReady(one, 'account')
    expect(two).toEqual(['account', 'phone'])
    expect(toggleReady(two, 'phone')).toEqual(['account'])
    expect(READY_ITEMS).toHaveLength(5)
  })

  it('counts practice time in whole seconds, never zero', () => {
    expect(practiceSeconds(1000, 1200)).toBe(1)
    expect(practiceSeconds(0, 47_400)).toBe(47)
  })

  it('wording promises nothing official and points only to the temple site', () => {
    const text = Object.entries(en)
      .filter(([key]) => key.startsWith('rh'))
      .map(([, value]) => value)
      .join(' ')
    expect(text).not.toMatch(/official/i)
    expect(en.rhPracticeIntro).toMatch(/Nothing is booked/)
    expect(en.rhReadyAgents).toMatch(/never through a WhatsApp agent/)
  })
})
