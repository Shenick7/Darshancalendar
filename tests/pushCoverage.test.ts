import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PUSH_COVERED_TEMPLE_IDS, PUSH_UNSUPPORTED_NOTE, isPushCoveredTemple } from '../src/lib/push'

describe('phone alert coverage', () => {
  it('offers phone alerts only for the temples the reminder worker sends', () => {
    const worker = readFileSync(new URL('../worker/darshancalendar-push.js', import.meta.url), 'utf8')
    const workerIds = [...new Set([...worker.matchAll(/templeId:\s*'([a-z-]+)'/g)].map((m) => m[1]))].sort()
    expect([...PUSH_COVERED_TEMPLE_IDS].sort()).toEqual(workerIds)
  })

  it('tells visitors of other temples to use calendar reminders instead', () => {
    expect(isPushCoveredTemple('tirumala')).toBe(true)
    expect(isPushCoveredTemple('sabarimala')).toBe(true)
    expect(isPushCoveredTemple('kashi')).toBe(false)
    expect(PUSH_UNSUPPORTED_NOTE).toContain('Tirumala and Sabarimala')
  })
})
