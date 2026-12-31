/**
 * Live status read from a trust's own pages: parsing (used by the Cloudflare Pages
 * Function in functions/api/live/) and the honesty rules for showing it (used by the app).
 *
 * Nothing here estimates. A figure is shown only when the trust's page states it, with the
 * time the trust published it (where the page gives one) and the time we read it.
 */

/** TTD's slotted sarva darshan (SSD) token counter on the tirumala.org home page. */
export interface TtdTokens {
  /** Slot number the counters are issuing now, as TTD writes it. */
  runningSlot: string
  /** Darshan day the tokens are for, YYYY-MM-DD. */
  forDate: string
  /** Tokens left for that day, as TTD writes it. */
  balance: number
}

/** TTD's daily darshan bulletin on news.tirumala.org. */
export interface TtdBulletin {
  /** "Present Situation on" day, YYYY-MM-DD. */
  situationDate: string
  /** Waiting compartments, when the bulletin gives a number. */
  compartments: number | null
  /** Approximate sarva darshan time in hours (without SSD token), when given. */
  hours: number | null
  /** When TTD published the post, ISO time (UTC), when known. */
  publishedAt: string | null
  /** The bulletin post itself. */
  url: string | null
}

/** What /api/live/tirumala answers. Each part is null when its page could not be read. */
export interface TtdLive {
  readAt: string
  tokens: TtdTokens | null
  bulletin: TtdBulletin | null
}

export const TTD_HOME_URL = 'https://www.tirumala.org/'
export const TTD_BULLETIN_LIST_URL = 'https://news.tirumala.org/category/darshan/'
/** WordPress REST search for the daily "Total pilgrims who had darshan" post. */
export const TTD_BULLETIN_API =
  'https://news.tirumala.org/wp-json/wp/v2/posts?search=Total%20pilgrims%20who%20had%20darshan&per_page=3&orderby=date&order=desc&_fields=date_gmt,link,title,content'

const MONTHS: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&', '&nbsp;': ' ', '&#8230;': '…', '&hellip;': '…', '&#8211;': '–', '&#8217;': '’',
  '&#038;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
}

/** HTML to plain text: tags out, a few common entities decoded, spaces collapsed. */
export function plainText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[#a-z0-9]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** "01-Jan-2027" to "2027-01-01". */
function dayFromDmy(value: string): string | null {
  const match = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(value)
  if (!match) return null
  const month = MONTHS[match[2].toLowerCase()]
  return month ? `${match[3]}-${month}-${match[1].padStart(2, '0')}` : null
}

/** "31-12-2026" or "31.12.2026" to "2026-12-31". */
function dayFromNumeric(value: string): string | null {
  const match = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/.exec(value)
  if (!match) return null
  const month = Number(match[2])
  const day = Number(match[1])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return `${match[3]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Reads the "Slotted Sarva Darshan" box on the tirumala.org home page. */
export function parseTtdTokens(html: string): TtdTokens | null {
  const text = plainText(html)
  const slot = /Running Slot:\s*([0-9A-Za-z]{1,6})\s+on\s+(\d{1,2}-[A-Za-z]{3}-\d{4})/i.exec(text)
  const balance = /Balance tickets for\s+(\d{1,2}-[A-Za-z]{3}-\d{4})\s*:\s*(\d{1,7})/i.exec(text)
  if (!slot || !balance) return null
  const forDate = dayFromDmy(balance[1])
  const slotDate = dayFromDmy(slot[2])
  // Both lines must speak of the same day, or we do not know what the numbers mean.
  if (!forDate || forDate !== slotDate) return null
  return { runningSlot: slot[1], forDate, balance: Number(balance[2]) }
}

/**
 * Reads one daily bulletin post. TTD writes it in English and Telugu, for example
 * "Present Situation on 31-12-2026: Waiting Compartments..06 Approx. Darsan Time for
 * Sarvadarshanam (with out SSD Tokens)…5 H."
 */
export function parseTtdBulletinText(text: string): Omit<TtdBulletin, 'publishedAt' | 'url'> | null {
  const situation = /Present\s+Situation\s+on\s+(\d{1,2}[-./]\d{1,2}[-./]\d{4})/i.exec(text)
  if (!situation) return null
  const situationDate = dayFromNumeric(situation[1])
  if (!situationDate) return null
  // Only read what follows the "present situation" heading: yesterday's totals come before it.
  const rest = text.slice(situation.index + situation[0].length, situation.index + situation[0].length + 600)
  const compartmentsMatch = /Waiting\s+Compartments?\s*[.:…\-–\s]*\s*(\d{1,3})\b/i.exec(rest)
  const hoursMatch = /Sarva\s*dar?s(?:h)?anam[^0-9]{0,80}?(\d{1,2}(?:\.\d)?)\s*(?:H\b|Hrs?\b|Hours?\b)/i.exec(rest)
  const compartments = compartmentsMatch ? Number(compartmentsMatch[1]) : null
  const hours = hoursMatch ? Number(hoursMatch[1]) : null
  if (compartments === null && hours === null) return null
  return {
    situationDate,
    compartments: compartments !== null && compartments <= 200 ? compartments : null,
    hours: hours !== null && hours > 0 && hours <= 72 ? hours : null,
  }
}

interface WpPost {
  date_gmt?: unknown
  link?: unknown
  content?: { rendered?: unknown } | unknown
}

/** Picks the newest readable bulletin from the WordPress REST answer. */
export function parseTtdBulletinApi(json: unknown): TtdBulletin | null {
  if (!Array.isArray(json)) return null
  for (const post of json as WpPost[]) {
    const content = post && typeof post.content === 'object' && post.content ? (post.content as { rendered?: unknown }).rendered : undefined
    if (typeof content !== 'string') continue
    const parsed = parseTtdBulletinText(plainText(content))
    if (!parsed) continue
    const published = typeof post.date_gmt === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(post.date_gmt) ? `${post.date_gmt}Z` : null
    const link = typeof post.link === 'string' && post.link.startsWith('https://news.tirumala.org/') ? post.link : null
    return { ...parsed, publishedAt: published, url: link }
  }
  return null
}

/** YYYY-MM-DD for a moment, in India time. */
export function istDay(date: Date): string {
  return new Date(date.getTime() + 330 * 60_000).toISOString().slice(0, 10)
}

function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export type BulletinState = 'today' | 'not-yet' | 'none'

export interface TtdLiveView {
  /** Token counter, only when it speaks of today or tomorrow (India time). */
  tokens: TtdTokens | null
  /** today: show the figures. not-yet: last bulletin is older, so show none of its numbers. */
  bulletinState: BulletinState
  bulletin: TtdBulletin | null
  readAt: Date | null
}

/** If our read is older than this, treat it as not read at all. */
export const LIVE_MAX_AGE_MS = 30 * 60_000

/** The honesty rules: which of TTD's figures may be shown right now. */
export function ttdLiveView(data: TtdLive | null, now: Date): TtdLiveView {
  const readAt = data && !Number.isNaN(Date.parse(data.readAt)) ? new Date(data.readAt) : null
  if (!data || !readAt || now.getTime() - readAt.getTime() > LIVE_MAX_AGE_MS || readAt.getTime() - now.getTime() > 5 * 60_000) {
    return { tokens: null, bulletinState: 'none', bulletin: null, readAt: null }
  }
  const today = istDay(now)
  const tokens = data.tokens && (data.tokens.forDate === today || data.tokens.forDate === addDays(today, 1)) ? data.tokens : null
  let bulletinState: BulletinState = 'none'
  if (data.bulletin) bulletinState = data.bulletin.situationDate === today ? 'today' : 'not-yet'
  return { tokens, bulletinState, bulletin: bulletinState === 'today' ? data.bulletin : null, readAt }
}

/** A light shape check on what the API answered, so a broken answer shows nothing. */
export function isTtdLive(value: unknown): value is TtdLive {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  if (typeof v.readAt !== 'string') return false
  const tokens = v.tokens as Record<string, unknown> | null
  if (tokens !== null && (typeof tokens !== 'object' || typeof tokens.runningSlot !== 'string' || typeof tokens.forDate !== 'string' || typeof tokens.balance !== 'number')) return false
  const bulletin = v.bulletin as Record<string, unknown> | null
  if (bulletin !== null && (typeof bulletin !== 'object' || typeof bulletin.situationDate !== 'string')) return false
  if (bulletin && bulletin.compartments !== null && typeof bulletin.compartments !== 'number') return false
  if (bulletin && bulletin.hours !== null && typeof bulletin.hours !== 'number') return false
  return true
}
