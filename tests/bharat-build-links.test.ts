import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
// @ts-expect-error plain ESM build script
import { renderTemplePage } from '../scripts/prerender.mjs'
// @ts-expect-error plain ESM build script
import { BHARAT_BUILD, BHARAT_BUILD_STATES, bharatBuildLinks } from '../scripts/bharat-build.mjs'

const byId = (id: string) => {
  const t = TEMPLES.find((x) => x.id === id)
  if (!t) throw new Error(`no temple ${id}`)
  return t
}

describe('links to Bharat Build', () => {
  it('give Siddhivinayak both the Mumbai transit page and the Maharashtra page', () => {
    const hrefs = bharatBuildLinks(byId('siddhivinayak')).map((l: { href: string }) => l.href)
    expect(hrefs).toEqual([`${BHARAT_BUILD}/transit/mumbai`, `${BHARAT_BUILD}/states/maharashtra`])
  })

  it('give a temple only its state page when its town has no transit page', () => {
    const hrefs = bharatBuildLinks(byId('meenakshi')).map((l: { href: string }) => l.href)
    expect(hrefs).toEqual([`${BHARAT_BUILD}/states/tamil-nadu`])
  })

  it('leave the block out where Bharat Build has no page for the state', () => {
    for (const temple of TEMPLES.filter((t) => !(t.state in BHARAT_BUILD_STATES))) {
      expect(bharatBuildLinks(temple), temple.id).toEqual([])
      const html = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026' })
      expect(html).not.toContain('On Bharat Build, from the same maker')
      expect(html).not.toContain(`${BHARAT_BUILD}/states/`)
      expect(html).not.toContain(`${BHARAT_BUILD}/transit/`)
    }
  })

  it('appear on the temple page, opening in a new tab, with the same-maker note', () => {
    const html = renderTemplePage(byId('siddhivinayak'), TEMPLES, { lastReviewedLabel: '31 Dec 2026' })
    expect(html).toContain(`<a href="${BHARAT_BUILD}/transit/mumbai" target="_blank" rel="noopener">`)
    expect(html).toContain('On Bharat Build, from the same maker')
  })

  it('only use the one Bharat Build address', () => {
    for (const temple of TEMPLES) {
      for (const l of bharatBuildLinks(temple)) expect(l.href.startsWith(`${BHARAT_BUILD}/`), temple.id).toBe(true)
    }
  })
})
