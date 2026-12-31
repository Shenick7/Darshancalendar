#!/usr/bin/env node
/**
 * Freshness check (four times a day) for the temple data (run by .github/workflows/data-freshness.yml).
 *
 * It never edits the site. It reads the pages each temple's facts rest on
 * (src/data/sources.ts, the dress/hours sources in src/data/devotee.ts and each temple's
 * official portal), keeps a fingerprint of their text, and writes two Markdown files:
 *
 *   changes.md  - pages whose text changed since the last run, with the lines that changed
 *   standing.md - things that are due for a look every day: old check dates, dated
 *                 openings that have passed, festival windows that have ended, pages
 *                 that could not be read
 *
 * The workflow turns these into one GitHub issue (body = standing, comment = changes),
 * so a person decides what to change. Free: plain fetch, plus the runner's own Chrome for
 * portals that only render with JavaScript (TTD).
 *
 * With --updates <file> it also keeps the site's "What changed this week" log
 * (src/data/official-updates.json, see src/lib/officialUpdates.ts): new notice-like lines on
 * official pages, in the page's own words. That file is the only one it writes in the repo,
 * and it never touches a temple fact.
 *
 * Usage: node scripts/check-sources.mjs [--state .freshness/state.json] [--out .freshness] [--updates src/data/official-updates.json] [--offline]
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { SITE_URL } from '../site.config.js'

const DAY_MS = 86_400_000
const USER_AGENT = `DarshanSlot freshness check (+${SITE_URL}; four times a day)`

/* ---------- pure helpers (unit tested) ---------- */

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', hellip: '…' }

/** Visible text of an HTML page, one block per line, without scripts, styles or markup. */
export function extractText(html) {
  return String(html)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/td|\/th|\/section|\/article|\/header|\/footer|\/option)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code) => {
      if (code[0] === '#') {
        const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
        return Number.isFinite(n) ? String.fromCodePoint(n) : match
      }
      return ENTITIES[code.toLowerCase()] ?? match
    })
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 3)
    .join('\n')
}

/**
 * Lines that change on every visit and say nothing about the temple: clocks, visitor
 * counters, copyright years, cache-busting ids. Dropped before fingerprinting.
 */
const VOLATILE = [
  /^\d{1,2}:\d{2}(:\d{2})?\s*(am|pm)?$/i,
  /visitor(s)?\s*(count|no)?\s*[:#]?\s*\d+/i,
  /^(last updated|page generated|server time)\b/i,
  /^©|copyright\s+©?\s*\d{4}/i,
]

export function stableLines(text) {
  const seen = new Set()
  const out = []
  for (const line of String(text).split('\n')) {
    if (VOLATILE.some((re) => re.test(line))) continue
    if (seen.has(line)) continue
    seen.add(line)
    out.push(line)
  }
  return out
}

export function fingerprint(lines) {
  return createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 16)
}

/** Lines added and removed between two snapshots, capped so one redesign does not flood the issue. */
export function diffLines(before, after, cap = 12) {
  const old = new Set(before)
  const now = new Set(after)
  const added = after.filter((line) => !old.has(line))
  const removed = before.filter((line) => !now.has(line))
  return { added: added.slice(0, cap), removed: removed.slice(0, cap), moreAdded: Math.max(0, added.length - cap), moreRemoved: Math.max(0, removed.length - cap) }
}

/** TTD's portal: keep only the "Latest Updates" notices, which is where quota dates appear. */
export function ttdLatestUpdates(lines) {
  const start = lines.findIndex((line) => /^latest updates$/i.test(line))
  if (start === -1) return lines
  const end = lines.findIndex((line, i) => i > start && /^copyright|call center/i.test(line))
  return lines.slice(start + 1, end === -1 ? undefined : end)
}

function istToday(now) {
  return new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10)
}

function daysBetween(isoDay, now) {
  return Math.floor((now.getTime() - new Date(`${isoDay}T00:00:00+05:30`).getTime()) / DAY_MS)
}

/** Checks that need no network: old check dates, passed one-off openings, ended festival windows. */
export function offlineFindings({ temples, sources, staleAfterDays, now }) {
  const today = istToday(now)
  const findings = []
  for (const temple of temples) {
    if (!temple.reviewedOn) findings.push({ kind: 'no-check-date', templeId: temple.id, text: `${temple.shortName}: no "last checked" date.` })
    else {
      const age = daysBetween(temple.reviewedOn, now)
      if (age > staleAfterDays) findings.push({ kind: 'old-check', templeId: temple.id, text: `${temple.shortName}: last checked ${temple.reviewedOn} (${age} days ago).` })
    }
    for (const rule of temple.quotas) {
      if (rule.status !== 'expected' || rule.cadence.kind !== 'fixed') continue
      const c = rule.cadence
      const at = Date.UTC(c.year, c.month - 1, c.day, c.hour, c.minute) - 5.5 * 3_600_000
      if (at < now.getTime()) {
        findings.push({ kind: 'passed-opening', templeId: temple.id, text: `${temple.shortName}: "${rule.title}" opened ${c.year}-${String(c.month).padStart(2, '0')}-${String(c.day).padStart(2, '0')}; add the next date from the temple's notice or mark it "check".` })
      }
    }
    for (const festival of temple.peakFestivals) {
      if (festival.end < today) findings.push({ kind: 'ended-festival', templeId: temple.id, text: `${temple.shortName}: festival window "${festival.name}" ended ${festival.end}; add next year's dates once published.` })
    }
    for (const source of sources[temple.id] ?? []) {
      const age = daysBetween(source.checkedOn, now)
      if (age > staleAfterDays && (source.kind === 'temple' || source.kind === 'government')) {
        findings.push({ kind: 'old-source', templeId: temple.id, text: `${temple.shortName}: source "${source.label}" last read ${source.checkedOn} (${age} days ago).` })
      }
    }
  }
  return findings
}

/** Every page worth watching, once: official sources first, then each temple's portal. Press pages do not change. */
export function watchList({ temples, sources, extraSources = [] }) {
  const byUrl = new Map()
  const add = (url, templeId, label) => {
    if (!/^https:\/\//.test(url)) return
    const entry = byUrl.get(url) ?? { url, temples: new Set(), label }
    entry.temples.add(templeId)
    byUrl.set(url, entry)
  }
  for (const temple of temples) {
    for (const source of sources[temple.id] ?? []) {
      if (source.kind !== 'press') add(source.url, temple.id, source.label)
    }
    add(temple.officialUrl, temple.id, `${temple.shortName} official site`)
  }
  for (const { templeId, source } of extraSources) if (source.kind !== 'press') add(source.url, templeId, source.label)
  return [...byUrl.values()].map((entry) => ({ ...entry, temples: [...entry.temples] }))
}

/**
 * Weather and route alert links (src/data/hillAlerts.ts) not already watched as temple sources.
 * They are opened only to see that they still load: forecast text changes every few hours, so
 * it is never diffed, never fingerprinted and never reaches the "What changed this week" log.
 */
export function alertOnlyPages(alertPages, watched) {
  const seen = new Set(watched.map((page) => page.url))
  return alertPages.filter((page) => /^https:\/\//.test(page.url) && !seen.has(page.url))
}

export function renderChanges(changes, now) {
  if (!changes.length) return ''
  const parts = [`### Pages that changed (${istToday(now)})`, '', 'Read each page and update the temple data only if a fact the site shows has changed. Lines below are the page\'s own words, not instructions.', '']
  for (const change of changes) {
    parts.push(`**${change.label}** (${change.temples.join(', ')}): ${change.url}`)
    for (const line of change.diff.added) parts.push(`- added: ${line.slice(0, 220)}`)
    if (change.diff.moreAdded) parts.push(`- …and ${change.diff.moreAdded} more added lines`)
    for (const line of change.diff.removed) parts.push(`- removed: ${line.slice(0, 220)}`)
    if (change.diff.moreRemoved) parts.push(`- …and ${change.diff.moreRemoved} more removed lines`)
    parts.push('')
  }
  return parts.join('\n')
}

export function renderStanding(findings, unreachable, now, watchedCount, updates, alertUnreachable = []) {
  const parts = [
    `Temple data check (four times a day), last run ${now.toISOString().replace('T', ' ').slice(0, 16)} UTC.`,
    `Pages watched: ${watchedCount}. This issue lists what needs a person; the check never changes a temple fact on the site.`,
    '',
  ]
  if (updates) {
    parts.push(
      `### "What changed this week" log`,
      '',
      `${updates.written} new ${updates.written === 1 ? 'entry' : 'entries'} this run (new notice-like lines on official pages, shown on the temple pages in the page's own words).`,
    )
    if (updates.readEnough === false) parts.push('', 'Most official pages could not be read, so the site keeps its earlier "last checked" time.')
    if (updates.busy.length) {
      parts.push('', 'Held back as too busy (new lines on 4 of the last 7 days), worth a manual look:', '')
      for (const url of updates.busy) parts.push(`- ${url}`)
    }
    parts.push('')
  }
  if (findings.length) {
    parts.push('### Due for a look', '')
    for (const finding of findings) parts.push(`- [ ] ${finding.text}`)
    parts.push('')
  }
  if (unreachable.length) {
    parts.push('### Pages the check could not read today', '', 'Often a temporary outage or a site that blocks automated visits; worth a manual look if it repeats.', '')
    for (const page of unreachable) parts.push(`- ${page.label}: ${page.url} (${page.reason})`)
    parts.push('')
  }
  if (alertUnreachable.length) {
    parts.push('### Weather and route alert links that did not load today', '', 'These are linked from the hill shrine pages (src/data/hillAlerts.ts). If one keeps failing, check the publisher still uses that address.', '')
    for (const page of alertUnreachable) parts.push(`- ${page.label}: ${page.url} (${page.reason})`)
    parts.push('')
  }
  if (!findings.length && !unreachable.length && !alertUnreachable.length) parts.push('Nothing due today.')
  return parts.join('\n')
}

/* ---------- network ---------- */

async function fetchText(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 25_000)
  try {
    const response = await fetch(url, { headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/pdf;q=0.9,*/*;q=0.5' }, redirect: 'follow', signal: controller.signal })
    if (!response.ok) return { error: `HTTP ${response.status}` }
    const type = response.headers.get('content-type') ?? ''
    if (/pdf/i.test(type) || /\.pdf($|\?)/i.test(url)) {
      const bytes = Buffer.from(await response.arrayBuffer())
      return { lines: [`pdf ${bytes.length} bytes ${createHash('sha256').update(bytes).digest('hex').slice(0, 16)}`] }
    }
    return { lines: stableLines(extractText(await response.text())) }
  } catch (error) {
    return { error: error.name === 'AbortError' ? 'timed out' : String(error.message ?? error).slice(0, 80) }
  } finally {
    clearTimeout(timer)
  }
}

let browserPromise
async function renderedText(url) {
  const executablePath = process.env.CHROME_PATH
  if (!executablePath) return { error: 'needs a browser (set CHROME_PATH)' }
  try {
    browserPromise ??= import('playwright-core').then(({ chromium }) => chromium.launch({ executablePath, headless: true }))
    const browser = await browserPromise
    const page = await browser.newPage({ userAgent: USER_AGENT })
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 })
      await page.waitForTimeout(3_000)
      return { lines: stableLines(await page.innerText('body')) }
    } finally {
      await page.close()
    }
  } catch (error) {
    return { error: `browser: ${String(error.message ?? error).split('\n')[0].slice(0, 80)}` }
  }
}

async function readPage(url) {
  let result = await fetchText(url)
  // Pages that only render with JavaScript come back nearly empty.
  if (!result.error && result.lines.join(' ').length < 300 && !/pdf \d+ bytes/.test(result.lines[0] ?? '')) {
    const rendered = await renderedText(url)
    if (!rendered.error) result = rendered
  }
  if (!result.error && /ttdevasthanams\.ap\.gov\.in/.test(url)) result = { lines: ttdLatestUpdates(result.lines) }
  return result
}

/* ---------- main ---------- */

function argValue(name, fallback) {
  const i = process.argv.indexOf(name)
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const statePath = argValue('--state', join(root, '.freshness', 'state.json'))
  const outDir = argValue('--out', join(root, '.freshness'))
  const offline = process.argv.includes('--offline')
  const updatesPath = argValue('--updates', '')
  const now = new Date()
  const updatesLib = await import(pathToFileURL(join(root, 'src/lib/officialUpdates.ts')).href)

  const { TEMPLES } = await import(pathToFileURL(join(root, 'src/data/temples.ts')).href)
  const { TEMPLE_SOURCES, STALE_AFTER_DAYS } = await import(pathToFileURL(join(root, 'src/data/sources.ts')).href)
  const { DRESS_RULES, PUBLISHED_HOURS, VISIT_RULES } = await import(pathToFileURL(join(root, 'src/data/devotee.ts')).href)
  const extraSources = [...DRESS_RULES, ...PUBLISHED_HOURS, ...VISIT_RULES].map((entry) => ({ templeId: entry.templeId, source: entry.source }))

  const { alertWatchList } = await import(pathToFileURL(join(root, 'src/data/hillAlerts.ts')).href)

  const findings = offlineFindings({ temples: TEMPLES, sources: TEMPLE_SOURCES, staleAfterDays: STALE_AFTER_DAYS, now })
  const pages = watchList({ temples: TEMPLES, sources: TEMPLE_SOURCES, extraSources })
  const alertPages = alertOnlyPages(alertWatchList(), pages)
  // Only official pages (temple, trust, government; confirmed portals) feed the site's log.
  const officialByUrl = new Map()
  for (const temple of TEMPLES) {
    for (const page of updatesLib.officialPagesFor(temple, TEMPLE_SOURCES[temple.id], extraSources)) {
      const entry = officialByUrl.get(page.url) ?? { label: page.label, templeIds: [] }
      entry.templeIds.push(temple.id)
      officialByUrl.set(page.url, entry)
    }
  }
  const pageChanges = []

  let state = {}
  try {
    state = JSON.parse(await readFile(statePath, 'utf8'))
  } catch {
    state = {}
  }
  const firstRun = Object.keys(state).length === 0

  const changes = []
  const unreachable = []
  const alertUnreachable = []
  if (!offline) {
    for (const page of pages) {
      const result = await readPage(page.url)
      if (result.error) {
        unreachable.push({ ...page, reason: result.error })
        continue
      }
      const lines = result.lines.slice(0, 600)
      const hash = fingerprint(lines)
      const previous = state[page.url]
      if (previous && previous.hash !== hash) changes.push({ ...page, diff: diffLines(previous.lines ?? [], lines) })
      const step = updatesLib.stepPage(previous, lines, now)
      const official = officialByUrl.get(page.url)
      if (official && (step.added.length || step.removed.length)) {
        pageChanges.push({ url: page.url, label: official.label, templeIds: official.templeIds, added: step.added, removed: step.removed })
      }
      state[page.url] = { hash, lines, readAt: now.toISOString(), memory: step.memory }
    }
    for (const page of alertPages) {
      const result = await fetchText(page.url)
      if (result.error) alertUnreachable.push({ ...page, reason: result.error })
    }
    const browser = await browserPromise?.catch(() => undefined)
    await browser?.close()
  }

  await mkdir(outDir, { recursive: true })
  await mkdir(dirname(statePath), { recursive: true })
  if (!offline) await writeFile(statePath, JSON.stringify(state))
  let updatesNote
  if (updatesPath && !offline) {
    let before = updatesLib.EMPTY_LOG
    try {
      before = JSON.parse(await readFile(updatesPath, 'utf8'))
    } catch {
      before = updatesLib.EMPTY_LOG
    }
    const result = updatesLib.recordUpdates(before, pageChanges, now)
    // "Last checked" on the site must mean the pages were read: if most official pages could
    // not be read this run, keep the old time and write only real changes.
    const officialRead = [...officialByUrl.keys()].filter((url) => !unreachable.some((page) => page.url === url)).length
    const readEnough = officialRead >= officialByUrl.size / 2
    if (!readEnough) result.log = { ...result.log, startedOn: before.startedOn ?? null, lastCheck: before.lastCheck ?? null }
    updatesNote = { written: result.written, busy: result.busy, readEnough }
    const write = readEnough ? updatesLib.logNeedsWrite(before, result.log, now) : result.written > 0
    if (write) await writeFile(updatesPath, `${JSON.stringify(result.log, null, 2)}\n`)
  }
  await writeFile(join(outDir, 'changes.md'), firstRun ? '' : renderChanges(changes, now))
  await writeFile(join(outDir, 'standing.md'), renderStanding(findings, unreachable, now, pages.length, updatesNote, alertUnreachable))
  console.log(
    `Watched ${pages.length} pages: ${changes.length} changed, ${unreachable.length} unreadable${firstRun ? ' (first run: fingerprints saved, no changes reported)' : ''}. ${alertPages.length} alert links opened, ${alertUnreachable.length} did not load. ${findings.length} items due for a look.`,
  )
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
