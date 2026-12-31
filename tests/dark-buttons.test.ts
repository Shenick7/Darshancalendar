import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('Sacred Midnight buttons', () => {
  it('keeps secondary buttons outlined in dark mode, both when chosen and when the phone is dark', () => {
    const css = readFileSync('src/styles/design.css', 'utf8')
    expect(css).toMatch(/:root\[data-theme="dark"\] \.btn\.secondary \{ background: transparent;/)
    expect(css).toMatch(/:root:not\(\[data-theme="light"\]\) \.btn\.secondary \{ background: transparent;/)
  })
})
