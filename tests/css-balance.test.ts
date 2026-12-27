import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('stylesheet', () => {
  it('closes every block, so later rules are not swallowed by an open @media', () => {
    const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    let depth = 0
    for (const ch of css) {
      if (ch === '{') depth++
      if (ch === '}') depth--
      expect(depth).toBeGreaterThanOrEqual(0)
    }
    expect(depth).toBe(0)
  })
})
