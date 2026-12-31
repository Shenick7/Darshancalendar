import { expect, it } from 'vitest'
import { GUIDES } from '../src/data/guides'
import { TEMPLES } from '../src/data/temples'
// @ts-expect-error Build-time module
import { guideStats, withdrawals } from '../scripts/trust-centre.mjs'

it('deduplicates URLs and uses the oldest review, with an IST calendar boundary', () => {
  const source = {kind: 'government', url: 'https://example.org/', checkedOn: '2026-12-01'}
  const guide = {sections: [{id: 'know', points: [{src: [0,1]}, {src: [1]}],
    sources: [source, {...source, url: source.url+'#test', checkedOn:'2026-12-20'}]}]}
  const now = new Date('2027-01-15T18:29:59Z')
  expect(guideStats(guide, now, {})).toMatchObject({entries:2, unchecked:1, loaded:0, overdue:0})
  const next = new Date(now.getTime()+1000)
  expect(guideStats(guide, next, {[source.url]:'403'})).toMatchObject({unchecked:0, loaded:0, overdue:1})
  expect(guideStats(guide, next, {[source.url]:'200'})).toMatchObject({loaded:1, overdue:1})
})

it('includes every guide and preserves the December audit withdrawal total', () => {
  expect(Object.values(withdrawals).reduce((n, count) => Number(n)+Number(count), 0)).toBe(219)
  for (const temple of TEMPLES) {
    const guide = GUIDES.find(g => g.templeId === temple.id)
    expect(guideStats(guide, new Date()).entries).toBeGreaterThan(0)
  }
})
