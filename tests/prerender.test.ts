import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import { describeCadence } from '../src/prerender/describe'
import { homeJsonLd, jsonLd, renderHomeSnapshot, renderSitemap, renderTemplePage, renderTemplesIndex } from '../src/prerender/pages'

const textOf = (html: string) => html.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"')

describe('static temple guides (readable without JavaScript)', () => {
  it('renders every temple with canonical URL, official link, review date and disclaimer', () => {
    for (const temple of TEMPLES) {
      const html = renderTemplePage(temple)
      expect(html).toContain(`<link rel="canonical" href="https://darshanslot.vercel.app/temples/${temple.id}/" />`)
      expect(html).toContain(`href="${temple.officialUrl}"`)
      expect(html).not.toContain('<script type="module"')
      const text = textOf(html)
      expect(text).toContain(temple.name)
      expect(text).toContain('Rules last reviewed')
      expect(text).toContain('not run by, endorsed by or affiliated with')
      expect(text.length).toBeGreaterThan(1500)
    }
  })

  it('opens external official links without leaking window.opener', () => {
    const html = renderTemplePage(TEMPLES[0])
    const external = html.match(/<a[^>]+href="https:\/\/(?!darshanslot)[^"]+"[^>]*>/g) ?? []
    expect(external.length).toBeGreaterThan(0)
    for (const tag of external) expect(tag).toContain('rel="noopener noreferrer"')
  })

  it('emits valid JSON-LD that cannot break out of its script tag', () => {
    for (const temple of TEMPLES) {
      const html = renderTemplePage(temple)
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      expect(blocks).toHaveLength(1)
      const data = JSON.parse(blocks[0][1])
      expect(data['@graph'].map((node: { '@type': string }) => node['@type'])).toEqual(['WebPage', 'PlaceOfWorship', 'BreadcrumbList'])
    }
    expect(jsonLd({ x: '</script><b>' })).not.toContain('</script>')
    const home = JSON.parse(homeJsonLd())
    expect(home['@graph'][2].itemListElement).toHaveLength(TEMPLES.length)
    expect(home['@graph'][2].numberOfItems).toBe(TEMPLES.length)
  })

  it('labels undated quotas as awaiting an official announcement, never with a guessed date', () => {
    const ayodhya = TEMPLES.find((temple) => temple.id === 'ayodhya')!
    const text = textOf(renderTemplePage(ayodhya))
    expect(text).toContain('Awaiting official announcement')
    expect(text).toContain('No dated release we can stand behind')
  })

  it('describes release rules in plain English with IST times', () => {
    const sed = TEMPLES[0].quotas.find((rule) => rule.id === 'ttd-sed')!
    expect(describeCadence(sed)).toBe('Around the 24th of each month at 10:00 AM IST, for darshan three months later.')
  })
})

describe('home snapshot and sitemap', () => {
  it('puts real content and links to every temple guide into the home page', () => {
    const html = renderHomeSnapshot(istWallTimeToUtc(2026, 12, 25, 18, 0))
    const text = textOf(html)
    expect(text).toContain('not run by, endorsed by or affiliated with')
    expect(text).toContain('Next expected quota openings')
    for (const temple of TEMPLES) expect(html).toContain(`href="/temples/${temple.id}/"`)
    expect(renderTemplesIndex()).toContain('Temple darshan booking guides')
  })

  it('lists clean URLs only (no duplicate ?temple= query pages)', () => {
    const xml = renderSitemap()
    expect(xml).not.toContain('?temple=')
    expect((xml.match(/<url>/g) ?? []).length).toBe(TEMPLES.length + 2)
  })
})
