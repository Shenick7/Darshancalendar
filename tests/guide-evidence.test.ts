import { expect, it } from 'vitest'
import { GUIDES } from '../src/data/guides'
import { correctionUrl, evidence } from '../src/lib/guideEvidence'

it('resolves every guide entry to its original citations, in order', () => {
  for (const guide of GUIDES) for (const section of guide.sections) {
    for (const item of [...section.points ?? [], ...section.paras ?? [], ...section.faq ?? []]) {
      const info = evidence(section, item)
      expect(info?.sources.map(s => [s.url, s.checkedOn])).toEqual(
        item.src.map(i => [section.sources[i].url, section.sources[i].checkedOn]),
      )
    }
  }
})

it('withholds the claim if any citation is missing, unconfirmed or incorrectly dated', () => {
  const section = GUIDES[0].sections[0]
  const ref = section.sources[0]
  expect(evidence(section, { src: [999] })).toBeNull()
  for (const bad of [{ ...ref, kind: 'listed' as const }, { ...ref, checkedOn: '2026-02-30' }]) {
    const sample = { ...section, sources: [bad, ref] }
    expect(evidence(sample, { src: [0, 1] })).toBeNull()
    expect(evidence(sample, { src: [1] })?.sources[0].url).toBe(ref.url)
  }
})

it('opens a public draft with section context and no visitor data', () => {
  const url = new URL(correctionUrl('https://darshanslot.pages.dev', 'tirumala', 'know'))
  expect(url.pathname).toBe('/Shenick7/Darshancalendar/issues/new')
  expect(url.searchParams.get('body')).toContain('/temple/tirumala/#guide-know')
  expect(url.searchParams.get('body')).toContain('public')
})
