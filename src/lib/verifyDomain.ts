import type { Temple } from '../types'
import { normalizeSearch } from './filters'

export interface DomainVerificationResult {
  status: 'empty' | 'invalid' | 'verified' | 'unverified'
  normalizedHost?: string
  isInsecureHttp?: boolean
  temple?: Temple
  suggestions: Temple[]
}

function stripWww(host: string): string {
  return host.toLowerCase().replace(/^www\./, '').replace(/\.$/, '')
}

function extractUrl(raw: string): { host: string; protocol: string } | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const urlTokenMatch = trimmed.match(/https?:\/\/[^\s<>"]+/i)
  const candidate = urlTokenMatch ? urlTokenMatch[0] : trimmed.split(/\s+/)[0]
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)
  const withScheme = hasScheme ? candidate : 'https://' + candidate
  try {
    const parsed = new URL(withScheme)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    const host = parsed.hostname.toLowerCase().replace(/\.$/, '')
    if (!host || !host.includes('.') || /\s/.test(host) || host.startsWith('.') || host.includes('..')) {
      return null
    }
    return { host, protocol: parsed.protocol }
  } catch {
    return null
  }
}

/** Common TLD / URL stop tokens that otherwise false-match official domains such as shrishyammandir.com. */
export const SUGGESTION_STOP_TOKENS = new Set([
  'com',
  'www',
  'in',
  'org',
  'gov',
  'net',
  'co',
  'app',
  'online',
  'site',
  'booking',
])

function suggestOfficialTemples(raw: string, host: string, temples: Temple[]): Temple[] {
  const hay = normalizeSearch(raw + ' ' + host.replace(/\./g, ' '))
  if (!hay) return []
  const tokens = hay.split(' ').filter((token) => token.length >= 3 && !SUGGESTION_STOP_TOKENS.has(token))
  const matches: Temple[] = []
  for (const temple of temples) {
    const keywords = normalizeSearch(
      [temple.id, temple.shortName, temple.city, temple.deity, temple.officialDomain, ...(temple.aliases ?? [])].join(' '),
    )
    if (tokens.some((token) => keywords.includes(token))) {
      matches.push(temple)
    }
  }
  return matches.slice(0, 3)
}

/**
 * Verifies a pasted URL or domain strictly against the 20 verified temple/government portals.
 * Rejects lookalikes & subdomain spoofs such as ttdevasthanams.ap.gov.in.scam.com.
 */
export function verifyPortalInput(raw: string, temples: Temple[]): DomainVerificationResult {
  if (!raw.trim()) {
    return { status: 'empty', suggestions: [] }
  }
  const parsed = extractUrl(raw)
  if (!parsed) {
    return {
      status: 'invalid',
      suggestions: suggestOfficialTemples(raw, '', temples),
    }
  }

  const inputHost = stripWww(parsed.host)
  const isInsecureHttp = parsed.protocol === 'http:'

  for (const temple of temples) {
    const officialHost = stripWww(temple.officialDomain)
    let urlHost: string
    try {
      urlHost = stripWww(new URL(temple.officialUrl).hostname)
    } catch {
      urlHost = officialHost
    }
    if (inputHost === officialHost || inputHost === urlHost) {
      return {
        status: 'verified',
        normalizedHost: parsed.host,
        isInsecureHttp,
        temple,
        suggestions: [],
      }
    }
  }

  return {
    status: 'unverified',
    normalizedHost: parsed.host,
    isInsecureHttp,
    suggestions: suggestOfficialTemples(raw, parsed.host, temples),
  }
}
