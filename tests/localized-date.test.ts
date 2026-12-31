import { describe, expect, it } from 'vitest'
import { localizedDate } from '../src/i18n'
import { checkedLabel } from '../scripts/prerender.mjs'

const SCRIPTS = {
  ta: /[\u0B80-\u0BFF]/,
  te: /[\u0C00-\u0C7F]/,
  hi: /[\u0900-\u097F]/,
  kn: /[\u0C80-\u0CFF]/,
  mr: /[\u0900-\u097F]/,
  bn: /[\u0980-\u09FF]/,
} as const

describe('review date in each language', () => {
  it('keeps the English label unchanged', () => {
    expect(localizedDate('en', '2026-12-27')).toBe('27 Dec 2026')
    expect(checkedLabel('2026-12-27')).toBe('27 Dec 2026')
  })

  it.each(Object.entries(SCRIPTS))('%s shows the month in its own script with the same digits', (code, script) => {
    const app = localizedDate(code as keyof typeof SCRIPTS, '2026-12-27')
    const page = checkedLabel('2026-12-27', code)
    for (const label of [app, page]) {
      expect(script.test(label), label).toBe(true)
      expect(label).not.toMatch(/Dec/)
      expect(label.match(/\d+/g)).toEqual(['27', '2026'])
    }
    expect(page).toBe(app)
  })
})
