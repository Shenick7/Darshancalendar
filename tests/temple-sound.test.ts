import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { existsSync, statSync } from 'node:fs'
import { tonicFor, SOUND_SECONDS } from '../src/lib/templeSound'
import { TempleSound } from '../src/components/TempleSound'
import { TEMPLES } from '../src/data/temples'
import { TEMPLE_CHANTS, templeChantFor } from '../src/data/templeChants'
import { DATA_LAST_REVIEWED_LABEL } from '../src/data/temples'
// @ts-expect-error plain-JS build script, no type declarations
import { renderTemplePage } from '../scripts/prerender.mjs'

describe('temple bell', () => {
  it('gives every temple a tonic in a calm range and stays short', () => {
    for (const temple of TEMPLES) {
      const f = tonicFor(temple.id)
      expect(f).toBeGreaterThan(120)
      expect(f).toBeLessThan(170)
    }
    expect(SOUND_SECONDS).toBeLessThanOrEqual(10)
  })
})

describe('temple chants', () => {
  it('ships a webm and m4a clip for each of the 22 temples that have a chant', () => {
    const ids = new Set(TEMPLES.map((temple) => temple.id))
    expect(Object.keys(TEMPLE_CHANTS)).toHaveLength(22)
    for (const id of Object.keys(TEMPLE_CHANTS)) {
      expect(ids.has(id), id).toBe(true)
      const chant = templeChantFor(id)!
      expect(chant.chant.trim()).not.toBe('')
      expect(chant.chantNative.trim()).not.toBe('')
      for (const ext of ['webm', 'm4a'] as const) {
        const path = `public/audio/${id}.${ext}`
        expect(existsSync(path), path).toBe(true)
        expect(statSync(path).size).toBeLessThan(300 * 1024)
      }
    }
    for (const temple of TEMPLES) {
      if (TEMPLE_CHANTS[temple.id]) continue
      expect(templeChantFor(temple.id), temple.id).toBeUndefined()
      expect(existsSync(`public/audio/${temple.id}.webm`), temple.id).toBe(false)
      expect(existsSync(`public/audio/${temple.id}.m4a`), temple.id).toBe(false)
    }
    expect(templeChantFor('golden-temple')).toBeUndefined()
  })

  it('renders no play button where there is no chant', () => {
    for (const templeId of ['golden-temple', 'palitana']) {
      const html = renderToStaticMarkup(createElement(TempleSound, { templeId, t: (k: string) => k }))
      expect(html, templeId).toBe('')
    }
  })

  it('offers a tap-to-play chant with webm and m4a, and does not preload', () => {
    const html = renderToStaticMarkup(createElement(TempleSound, { templeId: 'tirumala', t: (k: string) => k }))
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('chantPlay')
    expect(html).toContain('preload="none"')
    expect(html).toContain('loop')
    expect(html).not.toContain('autoplay')
    expect(html).toContain('/audio/tirumala.webm')
    expect(html).toContain('/audio/tirumala.m4a')
    expect(html).toContain('ఓం నమో వేంకటేశాయ')
  })

  it('puts the same player on the static Tirumala page and leaves Golden Temple without one', () => {
    const tirumala = renderTemplePage(TEMPLES[0], TEMPLES, {
      lastReviewedLabel: DATA_LAST_REVIEWED_LABEL,
      chant: templeChantFor('tirumala'),
    })
    expect(tirumala).toContain('data-temple-chant')
    expect(tirumala).toContain('preload="none"')
    expect(tirumala).toContain('/audio/tirumala.webm')
    expect(tirumala).toContain('/audio/tirumala.m4a')
    expect(tirumala).toContain('/temple-chant.js')
    expect(tirumala).not.toContain('autoplay')

    const golden = TEMPLES.find((t) => t.id === 'golden-temple')!
    const goldenHtml = renderTemplePage(golden, TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    expect(goldenHtml).not.toContain('data-temple-chant')
    expect(goldenHtml).not.toContain('Play chant')
    expect(goldenHtml).not.toContain('/temple-chant.js')
    expect(goldenHtml).not.toContain('/audio/golden-temple')
  })
})
