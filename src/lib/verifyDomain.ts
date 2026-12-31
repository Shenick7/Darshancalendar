import type { Temple } from '../types'
import { normalizeSearch } from './filters'

/**
 * verified: the exact address of a trust's site that we have checked.
 * unconfirmed: the address we list for a trust, but we could not confirm the trust runs it.
 * lookalike: copies a listed address (for example ttdevasthanams.ap.gov.in.scam.com). Treat as fake.
 * unverified: not in our list. Many genuine sites are not, so it is a warning, not a verdict.
 */
export interface DomainVerificationResult {
  status: 'empty' | 'invalid' | 'verified' | 'unconfirmed' | 'lookalike' | 'unverified'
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
  // Never give a single verdict for a forward containing several destinations.
  if (trimmed.split(/\s+/).filter(word => /[a-z0-9-]\.[a-z]{2,}/i.test(word)).length > 1 ||
      (trimmed.match(/https?:\/\//gi)?.length ?? 0) > 1) return null
  const urlTokenMatch = trimmed.match(/https?:\/\/[^\s<>"]+/i)
  const candidate = urlTokenMatch ? urlTokenMatch[0] : trimmed.split(/\s+/)[0]
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)
  const withScheme = hasScheme ? candidate : 'https://' + candidate
  try {
    const parsed = new URL(withScheme)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    if (parsed.username || parsed.password || parsed.port || candidate.includes('\\')) return null
    const host = parsed.hostname.toLowerCase().replace(/\.$/, '')
    if (!host || !host.includes('.') || /\s/.test(host) || host.startsWith('.') || host.includes('..')) {
      return null
    }
    return { host, protocol: parsed.protocol }
  } catch {
    return null
  }
}

/** URL and TLD words that would otherwise match a temple's keywords (e.g. "com" in shrishyammandir.com). */
export const SUGGESTION_STOP_TOKENS = new Set(['com', 'www', 'org', 'gov', 'nic', 'net', 'app', 'online', 'site', 'booking'])

/** Every address we accept for a temple, without www. */
export function officialHostsFor(temple: Temple): string[] {
  const hosts = [temple.officialDomain, ...(temple.otherOfficialDomains ?? [])].map(stripWww)
  try {
    hosts.push(stripWww(new URL(temple.officialUrl).hostname))
  } catch {
    /* officialUrl is checked by the dataset test */
  }
  return [...new Set(hosts)]
}

/** The distinctive part of an address: ttdevasthanams in ttdevasthanams.ap.gov.in. */
function distinctiveLabel(host: string): string {
  const labels = host.split('.').filter((label) => !['www', 'online', 'gov', 'nic', 'org', 'com', 'net', 'in', 'co'].includes(label))
  return labels.sort((a, b) => b.length - a.length)[0] ?? ''
}

/**
 * An address that contains a listed address, or its distinctive name (at least 6 letters),
 * without being one of the listed addresses. Exact matches are handled before this runs.
 */
function looksLikeCopy(inputHost: string, temple: Temple): boolean {
  return officialHostsFor(temple).some((official) => {
    if (inputHost === official) return false
    if (inputHost.includes(official)) return true
    const label = distinctiveLabel(official)
    return label.length >= 6 && inputHost.includes(label)
  })
}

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
 * Checks a pasted URL or domain against the listed trust and government addresses.
 * Flags copies such as ttdevasthanams.ap.gov.in.scam.com as lookalikes.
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
    if (officialHostsFor(temple).includes(inputHost)) {
      return {
        status: temple.domainUnconfirmed ? 'unconfirmed' : 'verified',
        normalizedHost: parsed.host,
        isInsecureHttp,
        temple,
        suggestions: [],
      }
    }
  }

  const copied = temples.find((temple) => looksLikeCopy(inputHost, temple))
  if (copied) {
    return {
      status: 'lookalike',
      normalizedHost: parsed.host,
      isInsecureHttp,
      temple: copied,
      suggestions: [copied],
    }
  }

  return {
    status: 'unverified',
    normalizedHost: parsed.host,
    isInsecureHttp,
    suggestions: suggestOfficialTemples(raw, parsed.host, temples),
  }
}
