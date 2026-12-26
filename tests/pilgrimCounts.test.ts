import { describe, expect, it } from 'vitest'
import { PILGRIM_COUNTS, countDisplayFor } from '../src/data/pilgrimCounts'
import { TEMPLES } from '../src/data/temples'

const at = (iso: string) => new Date(`${iso}T06:00:00+05:30`)

describe('pilgrim counts — only real official numbers', () => {
  it('every entry has source, URL, dates and a real temple', () => {
    const ids = new Set(TEMPLES.map((t) => t.id))
    for (const e of PILGRIM_COUNTS) {
      expect(ids.has(e.templeId)).toBe(true)
      expect(e.value).toBeGreaterThan(0)
      expect(e.sourceName.length).toBeGreaterThan(3)
      expect(e.sourceUrl).toMatch(/^https:\/\//)
      expect(e.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(e.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('Tirumala: yesterday only on the next IST day, then last-published', () => {
    expect(countDisplayFor('tirumala', at('2026-12-26')).state).toBe('yesterday')
    expect(countDisplayFor('tirumala', at('2026-12-27')).state).toBe('last-published')
    const stale = countDisplayFor('tirumala', at('2027-01-05'))
    expect(stale.state).toBe('last-published')
    if (stale.state === 'last-published') expect(stale.showWait).toBe(false)
  })

  it('Sabarimala quota shows today/tomorrow and expires after its date', () => {
    const d = countDisplayFor('sabarimala', at('2026-12-26'))
    expect(d.state).toBe('quota')
    if (d.state === 'quota') expect(d.entries.map((e) => e.value)).toEqual([30000, 35000])
    const d27 = countDisplayFor('sabarimala', at('2026-12-27'))
    if (d27.state === 'quota') expect(d27.entries.map((e) => e.value)).toEqual([35000])
    expect(countDisplayFor('sabarimala', at('2026-12-28')).state).toBe('not-published')
  })

  it('Vaishno Devi monthly shows with month, expires after 4 months', () => {
    expect(countDisplayFor('vaishno-devi', at('2026-12-26')).state).toBe('monthly')
    expect(countDisplayFor('vaishno-devi', at('2027-05-01')).state).toBe('not-published')
  })

  it('temples without official counts say not-published, never a number', () => {
    for (const id of ['rameswaram', 'meenakshi', 'golden-temple', 'guruvayur', 'ayodhya', 'kashi']) {
      expect(countDisplayFor(id, at('2026-12-26')).state).toBe('not-published')
    }
  })
})
