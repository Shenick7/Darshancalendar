import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { tonicFor, SOUND_SECONDS } from '../src/lib/templeSound'
import { TempleSound } from '../src/components/TempleSound'
import { TEMPLES } from '../src/data/temples'

describe('temple bell', () => {
  it('gives every temple a tonic in a calm range and stays short', () => {
    for (const temple of TEMPLES) {
      const f = tonicFor(temple.id)
      expect(f).toBeGreaterThan(120)
      expect(f).toBeLessThan(170)
    }
    expect(SOUND_SECONDS).toBeLessThanOrEqual(10)
  })

  it('renders as a stopped button: nothing plays until a tap', () => {
    const html = renderToStaticMarkup(createElement(TempleSound, { templeId: 'tirumala', t: (k: string) => k }))
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('soundPlay')
  })
})
