import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { WALKTHROUGHS, walkthroughFor } from '../src/data/walkthroughs'

const TEMPLE_HOSTS: Record<string, string[]> = {
  tirumala: ['tirumala.org'],
  'vaishno-devi': ['maavaishnodevi.org', 'www.maavaishnodevi.org'],
  shirdi: ['sai.org.in'],
  kashi: ['www.shrikashivishwanath.org'],
  'golden-temple': ['old.sgpc.net', 'sgpc.net'],
}

describe('first-visit walkthroughs', () => {
  it('covers the five busiest temples we chose, each a real temple on the site', () => {
    expect(WALKTHROUGHS.map((w) => w.templeId).sort()).toEqual(Object.keys(TEMPLE_HOSTS).sort())
    for (const walk of WALKTHROUGHS) expect(TEMPLES.some((t) => t.id === walk.templeId)).toBe(true)
  })

  it('every walkthrough has 4 to 8 steps and a source on the temple body’s own site', () => {
    for (const walk of WALKTHROUGHS) {
      expect(walk.steps.length).toBeGreaterThanOrEqual(4)
      expect(walk.steps.length).toBeLessThanOrEqual(8)
      expect(walk.sources.length).toBeGreaterThan(0)
      for (const source of walk.sources) {
        const url = new URL(source.url)
        expect(url.protocol).toBe('https:')
        expect(TEMPLE_HOSTS[walk.templeId]).toContain(url.hostname)
        expect(source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
  })

  it('steps are short, plain and never claim to be official', () => {
    for (const walk of WALKTHROUGHS) {
      for (const step of walk.steps) {
        expect(step.text.length).toBeLessThan(200)
        expect(step.text).not.toMatch(/\bofficial\b/i)
      }
    }
  })

  it('returns nothing for temples not yet written up', () => {
    expect(walkthroughFor('sabarimala')).toBeUndefined()
    expect(walkthroughFor('tirumala')?.steps[2].text).toMatch(/Vaikuntam Queue Complex/)
  })
})
