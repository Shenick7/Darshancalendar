import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TempleSketch } from '../src/components/TempleSketch'
import { VisitSheetBody } from '../src/components/VisitSheet'
import { SKETCH_PATHS, TEMPLE_SKETCH, sketchFor } from '../src/data/sketches'
import { TEMPLES } from '../src/data/temples'
import { makeTranslator } from '../src/i18n'
import { upcomingForTemple } from '../src/lib/quota'

describe('temple-style sketches', () => {
  it('every temple has a drawing, and no drawing points at a missing temple', () => {
    const ids = TEMPLES.map((temple) => temple.id).sort()
    expect(Object.keys(TEMPLE_SKETCH).sort()).toEqual(ids)
  })

  it('the three newest temples get the style a pilgrim would picture', () => {
    expect(sketchFor('srisailam')).toEqual({ style: 'gopuram' })
    expect(sketchFor('omkareshwar')).toEqual({ style: 'nagara', seaside: true })
    expect(sketchFor('amarnath')).toEqual({ style: 'hill' })
  })

  it('every style has fill and line layers made only of SVG path commands', () => {
    for (const [style, layers] of Object.entries(SKETCH_PATHS)) {
      expect(layers.some((layer) => layer.kind === 'fill'), style).toBe(true)
      expect(layers.some((layer) => layer.kind === 'line'), style).toBe(true)
      for (const layer of layers) expect(layer.d, style).toMatch(/^[MLHVCQTSAZmlhvcqtsaz0-9 .,-]+$/)
    }
  })

  it('renders as decorative, so screen readers skip it', () => {
    const html = renderToStaticMarkup(createElement(TempleSketch, { templeId: 'rameswaram' }))
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('data-sketch="gopuram"')
    expect(html).toContain('sk-sea')
    expect(sketchFor('unknown-temple').style).toBe('nagara')
  })
})

describe('printable visit sheet', () => {
  const now = new Date('2026-12-26T05:00:00Z')
  const tirumala = TEMPLES.find((temple) => temple.id === 'tirumala')!
  const t = makeTranslator('en')

  it('says it is unofficial, names the only booking site, and keeps the credit', () => {
    const html = renderToStaticMarkup(
      createElement(VisitSheetBody, { temple: tirumala, quotas: upcomingForTemple(tirumala, now), now, locale: 'en', t }),
    )
    expect(html).toContain('Unofficial planning aid')
    expect(html).toContain(`Book only on ${tirumala.officialDomain}`)
    expect(html).toContain('A Shenick Jain Product')
    expect(html).toContain('Printed on 26 December 2026')
  })

  it('shows every dated opening with its trust label, never a bare date', () => {
    const quotas = upcomingForTemple(tirumala, now)
    const html = renderToStaticMarkup(createElement(VisitSheetBody, { temple: tirumala, quotas, now, locale: 'en', t }))
    const shown = Math.min(quotas.length, 4)
    const labels = html.match(/\((Expected[^)]*|Officially confirmed|Reported|Announcement pending)\)/g) ?? []
    expect(labels.length).toBe(shown)
  })

  it('gives one tick box per checklist item', () => {
    const html = renderToStaticMarkup(
      createElement(VisitSheetBody, { temple: tirumala, quotas: [], now, locale: 'en', t }),
    )
    expect((html.match(/class="vs-box"/g) ?? []).length).toBe(tirumala.checklist.length)
    expect(html).toContain(tirumala.officialDomain)
  })
})

describe('brand files', () => {
  it('favicon and header use the same original lamp-and-calendar mark, and nothing says official', () => {
    const favicon = readFileSync('public/favicon.svg', 'utf8')
    const html = readFileSync('index.html', 'utf8')
    expect(favicon).toContain('#D9A441')
    expect(html).toContain('class="brand-mark"')
    expect(favicon.toLowerCase()).not.toContain('official')
  })
})
