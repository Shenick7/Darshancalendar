import { expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { hospitals } from '../src/data/visitHelp'
import { renderTemplePage } from '../scripts/prerender.mjs'

it('offers emergency calling without JavaScript and scopes hospital links to the right district', () => {
  for (const temple of TEMPLES) {
    const page = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026' })
    expect(page).toContain('href="tel:112"')
    const directory = hospitals[temple.id]
    if (directory) {
      expect(directory.url).toMatch(/^https:\/\/[\w.-]+\.(nic|gov)\.in\//)
      expect(page).toContain(directory.url)
      expect(page).toContain(directory.area)
    } else {
      expect(page).not.toContain('District hospital listings')
    }
  }
  expect(hospitals['kundalpur-mp']?.area).toBe('Damoh')
  expect(hospitals['rajgir-kundalpur']?.area).toBe('Nalanda')
})
