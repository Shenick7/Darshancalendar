import { describe, expect, it } from 'vitest'
import { DRESS_RULES, dressRulesFor } from '../src/data/dress'
import { TEMPLES } from '../src/data/temples'

describe('dress visualisation rules', () => {
  it('covers all 20 temples with at least one allowed garment', () => {
    expect(TEMPLES).toHaveLength(20)
    for (const temple of TEMPLES) {
      expect(DRESS_RULES[temple.id], temple.id).toBeDefined()
      expect(dressRulesFor(temple.id).allowed.length).toBeGreaterThan(0)
    }
    expect(Object.keys(DRESS_RULES)).toHaveLength(20)
  })

  it('never lists a garment as both allowed and not allowed', () => {
    for (const [id, rules] of Object.entries(DRESS_RULES)) {
      for (const garment of rules.allowed) {
        expect(rules.notAllowed, `${id}:${garment}`).not.toContain(garment)
      }
    }
  })

  it('keeps signature rules from the sourced dress text', () => {
    expect(dressRulesFor('sabarimala').allowed).toContain('black')
    expect(dressRulesFor('golden-temple').allowed).toContain('headCover')
    expect(dressRulesFor('guruvayur').allowed).toContain('setMundu')
    expect(dressRulesFor('padmanabhaswamy').notAllowed).toContain('salwar')
    expect(dressRulesFor('tirumala').notAllowed).toContain('shorts')
    expect(dressRulesFor('tirumala').notAllowed).toContain('formal')
    expect(dressRulesFor('tirumala').allowed).not.toContain('formal')
  })
})
