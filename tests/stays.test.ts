import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BOOKING_HOSTS, CARRY_TOPICS, STAY_DRESS, stayDressSources } from '../src/data/stays'
import { TEMPLES } from '../src/data/temples'

/** Hotel sellers, agents, travel sites, news sites and blogs never back a line here. */
const NOT_OFFICIAL =
  /(makemytrip|goibibo|booking\.com|agoda|oyo|tripadvisor|yatra\.com|yatradham|cleartrip|trivago|airbnb|hotels\.com|redbus|guruvayurtemple\.org|ujjaindarshan|templesinindiainfo|blogspot|wikipedia|timesofindia|hindustantimes|indianexpress|thehindu|deccanchronicle|thehansindia|orissapost|odishabytes|freepressjournal|patrika)/i

describe('trust stays and dress rules', () => {
  it('belong to temples on the site, once each, and cover the 23 temples and 22 Jain tirths', () => {
    const ids = STAY_DRESS.map((e) => e.templeId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(TEMPLES.some((t) => t.id === id), id).toBe(true)
    expect(ids.length).toBeGreaterThanOrEqual(45)
  })

  it('rest only on temple, trust or government pages, each with the day it was read', () => {
    for (const entry of STAY_DRESS) {
      for (const s of stayDressSources(entry)) {
        expect(['temple', 'government'], `${entry.templeId} ${s.url}`).toContain(s.kind)
        expect(s.url).toMatch(/^https:\/\//)
        expect(s.url, entry.templeId).not.toMatch(NOT_OFFICIAL)
        expect(s.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(s.label.length).toBeGreaterThan(5)
      }
    }
  })

  it('link booking only to the trust’s or the government’s own site', () => {
    for (const entry of STAY_DRESS) {
      for (const stay of entry.stays) {
        if (!stay.bookUrl) continue
        const host = new URL(stay.bookUrl).hostname
        expect(BOOKING_HOSTS[host], `${entry.templeId}: ${host}`).toBeDefined()
        expect(stay.bookUrl).toMatch(/^https:\/\//)
      }
    }
  })

  it('give a booking window only with the page it comes from', () => {
    for (const entry of STAY_DRESS) {
      for (const stay of entry.stays) {
        if (stay.window) expect(stay.windowSource ?? stay.source, `${entry.templeId}/${stay.name}`).toBeDefined()
        expect(['trust', 'government']).toContain(stay.runBy)
      }
    }
  })

  it('say out loud what no official page covers, and never list a topic as both', () => {
    for (const entry of STAY_DRESS) {
      const covered = new Set(entry.carry.map((r) => r.topic))
      for (const gap of entry.unpublished) {
        expect(CARRY_TOPICS).toContain(gap)
        expect(covered.has(gap), `${entry.templeId}: ${gap}`).toBe(false)
      }
      // Every core topic is either covered or named as a gap ('other' is optional).
      for (const topic of CARRY_TOPICS.filter((t) => t !== 'other')) {
        expect(covered.has(topic) || entry.unpublished.includes(topic), `${entry.templeId}: ${topic}`).toBe(true)
      }
      // A temple with no stays still tells the pilgrim why.
      if (!entry.stays.length) expect(entry.staysNote, entry.templeId).toBeTruthy()
    }
  })

  it('keep private sellers, prices from listing sites and payment handles out of the text', () => {
    const text = JSON.stringify(STAY_DRESS)
    expect(text).not.toMatch(/@(ok|ybl|paytm|upi|axl|ibl)\b/i)
    expect(text).not.toMatch(/whatsapp\s*(us|on)\s*\+?\d/i)
    expect(text).not.toMatch(NOT_OFFICIAL)
  })

  it('has every label in all seven languages', () => {
    const keys = [...readFileSync('src/components/StayAndDress.tsx', 'utf8').matchAll(/'(sd[A-Z]\w+)'/g)].map((m) => m[1])
    expect(keys.length).toBeGreaterThan(10)
    for (const loc of ['en', 'ta', 'te', 'hi', 'kn', 'mr', 'bn']) {
      const dict = readFileSync(`src/i18n/${loc}.ts`, 'utf8')
      for (const k of new Set(keys)) expect(dict, `${loc}: ${k}`).toMatch(new RegExp(`\\n  ${k}: `))
    }
  })
})
