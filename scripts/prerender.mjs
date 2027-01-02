/**
 * Build-time prerendering for DarshanSlot (zero dependencies, ₹0 static).
 *
 * Runs after `vite build` (see package.json "build"). Generates:
 *  - dist/temple/<id>/index.html  readable static page per temple
 *  - dist/temples/index.html      index of all temple guide pages
 *  - dist/temple.css              shared stylesheet for the static pages
 *  - dist/sitemap.xml             real crawlable URLs (no query duplicates)
 *  - a static fallback inside dist/index.html #root (React replaces it)
 *  - the temple-page precache list inside dist/sw.js
 *
 * Static pages describe quota patterns and honest status labels only.
 * They never print a computed "next opening" date, which would go stale
 * in cached HTML and could be mistaken for an official announcement.
 */
import { citation, correctionNotice, correctionUrl, evidence } from '../src/lib/guideEvidence.ts'
import { renderBharatBuildLinks } from './bharat-build.mjs'
import { MORE_FREE_TOOLS } from './more-free-tools.mjs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// Single source: /site.config.js (override with the VITE_SITE_URL build variable).
export { SITE_URL, SITE_HOST } from '../site.config.js'
import { SITE_URL, SITE_HOST } from '../site.config.js'
export const DISCLAIMER =
  'DarshanSlot is an independent, free planning aid. It is not a government or temple-trust platform, ' +
  'it does not sell tickets, and it is not authorised by any temple authority. Confirm dates and payment details directly with ' +
  'the temple before you travel.'

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function timeLabel(hour, minute) {
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  return `${h12}:${String(minute).padStart(2, '0')} ${suffix} IST`
}

/** Honest status vocabulary: confirmed is never claimed from pattern/report data. */
function fill(template, vars) {
  let text = template
  for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v))
  return text
}

export function statusLabel(rule, now = new Date(), templates) {
  const tpl = (key, english) => templates?.[key] ?? english
  if (rule.status === 'check') {
    return tpl('statusCheck', 'Awaiting official announcement — no dated release we can confirm. Check the official portal.')
  }
  if (rule.cadence.kind === 'fixed') {
    const opensUtc = Date.UTC(rule.cadence.year, rule.cadence.month - 1, rule.cadence.day, rule.cadence.hour, rule.cadence.minute) - 330 * 60 * 1000
    if (opensUtc <= now.getTime()) {
      return tpl('statusPassed', 'This reported window has passed. Awaiting official announcement for the next window — confirm on the official portal.')
    }
    return tpl('statusExpectedFixed', 'Expected — reported/pattern date, not yet an official announcement. Confirm on the official portal.')
  }
  return tpl('statusExpected', 'Expected — based on recent official notices; the next release is awaiting official announcement. Confirm on the official portal.')
}

/** UTC instant a fixed-date rule opens, or null for recurring and check rules. */
export function fixedOpensAt(rule) {
  if (rule.status === 'check' || rule.cadence.kind !== 'fixed') return null
  const c = rule.cadence
  return new Date(Date.UTC(c.year, c.month - 1, c.day, c.hour, c.minute) - 330 * 60 * 1000)
}

/** IST label such as "26 Dec 2026, 10:19 am IST", used to stamp when a static page was built. */
export function istStamp(date) {
  return `${new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(date)} IST`
}

/**
 * Status line for one rule. A fixed-date rule carries both its before and after text, and
 * /guide-live.js shows the right one for the reader's clock, so the page stays true between
 * deploys. Without JavaScript the build-time state shows, stamped with the build time.
 */
export function statusBlock(rule, now, { label, templates, d }) {
  const opensAt = fixedOpensAt(rule)
  const strong = `<strong>${escapeHtml(label)}</strong>`
  if (!opensAt) return `<p class="status">${strong} ${escapeHtml(statusLabel(rule, now, templates))}</p>`
  const passed = opensAt.getTime() <= now.getTime()
  const dd = d ?? ((_, en) => en)
  // A date the temple itself published is Confirmed, not "reported/pattern".
  const before =
    rule.sourceKind === 'official-notice'
      ? `${dd('trustConfirmed', 'Confirmed')}: ${dd('trustConfirmedExplain', 'The temple authority has published this date and time.')}`
      : statusLabel(rule, new Date(opensAt.getTime() - 1), templates)
  const after = (d ?? ((_, en) => en))('stateOpened', 'Opened · check portal for slots left')
  const asOf = (d ?? ((_, en) => en))('guideStatusAsOf', 'Status as of {time}.').split('{time}').join(istStamp(now))
  return `<p class="status" data-opens="${opensAt.toISOString()}">${strong} <span data-when="before"${passed ? ' hidden' : ''}>${escapeHtml(before)}</span><span data-when="after"${passed ? '' : ' hidden'}>${escapeHtml(after)}</span></p>
<noscript><p class="muted">${escapeHtml(asOf)}</p></noscript>`
}

/** "official portal", unless we could not confirm the listed site belongs to the trust. */
export function portalLabel(temple) {
  return temple.domainUnconfirmed ? 'listed site (not confirmed as official)' : 'official portal'
}

export function cadenceLabel(rule, templates, localizeLabel) {
  const tpl = (key, vars, english) => fill(templates?.[key] ?? english, vars)
  const c = rule.cadence
  if (rule.status === 'check') {
    return tpl('cadenceCheck', {}, 'No confirmed release day or time is published here, on purpose: guessing one could send you to the portal on the wrong day.')
  }
  switch (c.kind) {
    case 'monthly':
      return tpl('cadenceMonthly', { day: c.day, time: timeLabel(c.hour, c.minute), months: c.monthsAhead }, `Pattern from recent notices: usually opens on day ${c.day} of the month at ${timeLabel(c.hour, c.minute)}, for darshan about ${c.monthsAhead} month${c.monthsAhead === 1 ? '' : 's'} ahead. The trust confirms each month's exact dates about a week ahead.`)
    case 'monthStart':
      return tpl('cadenceMonthStart', { time: timeLabel(c.hour, c.minute), months: c.monthsAhead }, `Pattern from recent notices: usually opens on day 1 of the month at ${timeLabel(c.hour, c.minute)}, for darshan about ${c.monthsAhead} month${c.monthsAhead === 1 ? '' : 's'} ahead.`)
    case 'daily':
      return tpl('cadenceDaily', { time: timeLabel(c.hour, c.minute), label: localizeLabel ? localizeLabel(c.forLabel) : c.forLabel }, `Daily pattern: check around ${timeLabel(c.hour, c.minute)} for ${c.forLabel}.`)
    case 'daysAhead':
      return tpl('cadenceDaysAhead', { days: c.days }, `Booking window about ${c.days} days ahead of the visit date.`)
    case 'fixed':
      return tpl('cadenceFixed', { day: c.day, month: MONTHS[c.month - 1], year: c.year, time: timeLabel(c.hour, c.minute), label: localizeLabel ? localizeLabel(c.forLabel) : c.forLabel }, `Reported opening: ${c.day} ${MONTHS[c.month - 1]} ${c.year} at ${timeLabel(c.hour, c.minute)}, for ${c.forLabel}.`)
    default:
      return ''
  }
}

function templeNav(temples, currentId, locale = 'en', names, heading) {
  const short = (t) => names?.temples?.[t.id]?.short ?? t.shortName
  const items = temples
    .map((t) =>
      t.id === currentId
        ? `<li><strong aria-current="page">${escapeHtml(short(t))}</strong></li>`
        : `<li><a href="${templePath(locale, t.id)}">${escapeHtml(short(t))}</a></li>`,
    )
    .join('\n')
  return `<nav aria-label="${escapeHtml(heading ?? 'All temple guides')}"><h2>${escapeHtml(heading ?? `All ${temples.length} temple guides`)}</h2><ul class="temple-nav">${items}</ul></nav>`
}

const LANG_LABELS = { en: 'English', ta: 'தமிழ்', te: 'తెలుగు', hi: 'हिन्दी', kn: 'ಕನ್ನಡ', mr: 'मराठी', bn: 'বাংলা' }
function langNav(locale, pathFor) {
  const links = LOCALES.map((l) =>
    l === locale
      ? `<strong aria-current="true" lang="${l}">${LANG_LABELS[l]}</strong>`
      : `<a href="${pathFor(l)}" lang="${l}">${LANG_LABELS[l]}</a>`,
  ).join(' · ')
  return `<nav aria-label="Language"><p>${links}</p></nav>`
}

export const LOCALES = ['en', 'ta', 'te', 'hi', 'kn', 'mr', 'bn']
const OG_LOCALE = { en: 'en_IN', ta: 'ta_IN', te: 'te_IN', hi: 'hi_IN', kn: 'kn_IN', mr: 'mr_IN', bn: 'bn_IN' }

export function templePath(locale, id) {
  return locale === 'en' ? `/temple/${id}/` : `/${locale}/temple/${id}/`
}
export function templesIndexPath(locale) {
  return locale === 'en' ? '/temples/' : `/${locale}/temples/`
}
function hreflangLinks(pathFor) {
  return [
    ...LOCALES.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${pathFor(l)}">`),
    `<link rel="alternate" hreflang="x-default" href="${SITE_URL}${pathFor('en')}">`,
  ].join('\n')
}

function head({ title, description, canonical, trust = false, locale = 'en', alternates = '' }) {
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">\n${alternates}
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="Darshan Slot">
<meta property="og:locale" content="${OG_LOCALE[locale] ?? 'en_IN'}">
<meta property="og:image" content="${SITE_URL}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FAF7EF">
<script src="/theme-init.js"></script>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Mukta:wght@400;600;700&display=swap">
<link rel="stylesheet" href="/temple.css">
${trust ? '<link rel="stylesheet" href="/trust.css">' : ''}
</head>`
}

/** The temple's own written dress rule, quoted with its source, under our general note. */
function officialDress(rule, locale) {
  if (!rule) return ''
  const lang = locale === 'en' ? '' : ' lang="en"'
  const text = `Official rule (${rule.appliesTo}): men, ${rule.men.wear.toLowerCase()}; women, ${rule.women.wear.toLowerCase()}.` +
    (rule.notAllowed ? ` Not allowed: ${rule.notAllowed.toLowerCase()}.` : '')
  return `<br><span class="official-dress"${lang}>${escapeHtml(text)} <a href="${escapeHtml(rule.source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(`Source: ${rule.source.label}, checked ${rule.source.checkedOn}`)} ↗</a></span>`
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** "2026-12-27" -> "27 Dec 2026" */
export function checkedLabel(iso, locale = 'en') {
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!(y && m && d)) return String(iso)
  if (locale === 'en') return `${d} ${MONTHS_SHORT[m - 1]} ${y}`
  return new Intl.DateTimeFormat(`${locale}-IN`, { timeZone: 'UTC', numberingSystem: 'latn', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(y, m - 1, d)))
}

const SOURCE_KIND_EN = { temple: 'temple site', government: 'government site', press: 'press report', listed: 'listed site, not confirmed' }
const SOURCE_KIND_KEY = { temple: 'sourceKindTemple', government: 'sourceKindGovernment', press: 'sourceKindPress', listed: 'sourceKindListed' }

function sourceList(sources, d) {
  const safe = (sources ?? []).filter((source) => /^https:\/\//.test(source.url))
  if (!safe.length) return ''
  const items = safe
    .map((source) => `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)} ↗</a> (${escapeHtml(d(SOURCE_KIND_KEY[source.kind], SOURCE_KIND_EN[source.kind]))})</li>`)
    .join('')
  return `<p class="reviewed">${escapeHtml(d('sourcesTitle', 'Where this comes from (official pages first):'))}</p>\n<ul class="sources">${items}</ul>`
}


/** Headings for the pilgrim guide sections, in page order (mirrors src/data/guides/types.ts). */
export const GUIDE_SECTION_TITLES = {
  know: 'Good to know first',
  why: 'Why pilgrims come',
  inside: 'What you will see',
  day: 'Daily timings and rituals',
  darshan: 'How darshan works',
  yatra: 'The climb and yatra route',
  rules: 'Dress and temple rules',
  reach: 'Getting there',
  stay: 'Where to stay and eat',
  when: 'When to go',
  access: 'Seniors, wheelchairs and children',
  nearby: 'Sacred places nearby',
  tips: 'First-timer tips',
  faq: 'Questions pilgrims ask',
}

function evidenceDetails(summary, sources) {
  const rows = sources.map(ref =>
    `<p><a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.label)} ↗</a><br>${ref.publisher} · ${escapeHtml(ref.host)} · Reviewed <time datetime="${ref.checkedOn}">${ref.reviewed}</time></p>`
  ).join('')
  return `<details class="guide-evidence"><summary>${escapeHtml(summary)}</summary>${rows}</details>`
}

function guideEntry(section, item, text) {
  const info = evidence(section, item)
  if (!info) return '<p>Under review. Confirm directly with the temple.</p>'
  return `<p>${escapeHtml(text)}</p>${evidenceDetails(info.summary, info.sources)}`
}

/**
 * The full pilgrim guide for one temple: a contents list, then one section per topic.
 * Preserve the original source indices and show evidence beside each claim.
 */
export function renderGuide(guide, temple, { walkthrough } = {}) {
  if (!guide?.sections?.length) return ''
  const sections = guide.sections.filter(sec => GUIDE_SECTION_TITLES[sec.id] && sec.sources?.some(citation))
  if (!sections.length) return ''
  const toc = sections
    .map((sec) => `<li><a href="#guide-${sec.id}">${escapeHtml(GUIDE_SECTION_TITLES[sec.id])}</a></li>`)
    .join('')
  const body = sections
    .map((sec) => {
      const paras = (sec.paras ?? []).map((item) => guideEntry(sec, item, item.text)).join('\n')
      const points = sec.points?.length ? `<ul>${sec.points.map((item) => `<li>${guideEntry(sec, item, item.text)}</li>`).join('')}</ul>` : ''
      const faq = (sec.faq ?? [])
        .map((item) => `<details><summary>${escapeHtml(item.q)}</summary>${guideEntry(sec, item, item.a)}</details>`)
        .join('\n')
      const steps =
        sec.id === 'tips' && walkthrough?.steps?.length
          ? `<h4>Step by step on the day</h4>\n<ol class="guide-steps">${walkthrough.steps.map((step) => `<li>${escapeHtml(step.text)}</li>`).join('')}</ol>`
          : ''
      const walkRefs = steps ? walkthrough.sources.map(w => citation({ ...w, kind: 'temple' })).filter(Boolean) : []
      const correction = correctionUrl(SITE_URL, temple.id, sec.id)
      return `<section class="guide-sec${sec.id === 'know' ? ' guide-know' : ''}" id="guide-${sec.id}" aria-labelledby="guide-${sec.id}-h">
<h3 id="guide-${sec.id}-h">${escapeHtml(GUIDE_SECTION_TITLES[sec.id])}</h3>
${paras}
${points}
${faq}
${steps}
${walkRefs.length ? evidenceDetails('Sources for the walkthrough', walkRefs) : ''}
<details class="guide-evidence"><summary>Suggest a correction</summary>
<p>${escapeHtml(correctionNotice)}</p>
<a href="${escapeHtml(correction)}" target="_blank" rel="noopener noreferrer">Open a draft on GitHub ↗</a></details>
</section>`
    })
    .join('\n')
  return `<section class="guide" id="guide" aria-labelledby="guide-title">
<h2 id="guide-title">Pilgrim guide to ${escapeHtml(temple.shortName)}</h2>
<p class="guide-intro">Based on the sources below, reviewed ${escapeHtml(checkedLabel(guide.checkedOn))}. Confirm current rules directly with the temple before travel.</p>
<nav class="guide-toc" aria-label="In this guide"><ol>${toc}</ol></nav>
${body}
</section>`
}

function ouDay(day, tag) {
  return new Intl.DateTimeFormat(tag, { numberingSystem: 'latn', timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(`${day}T00:00:00Z`))
}

function ouCheck(date, tag) {
  return new Intl.DateTimeFormat(tag, { numberingSystem: 'latn', timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hourCycle: 'h12' }).format(date)
}

/**
 * "What changed this week" (see src/lib/officialUpdates.ts): new notice-like lines the
 * temple data check saw on official pages, quoted and linked. `view` is templeUpdates().
 */
export function renderOfficialUpdates(view, { t, locale = 'en' }) {
  if (!view || !view.pageCount) return ''
  const tag = locale === 'en' ? 'en-IN' : `${locale}-IN`
  const quote = (lines, url) => lines.map((line) => `<blockquote cite="${escapeHtml(url)}"><p>${escapeHtml(line)}</p></blockquote>`).join('')
  const items = view.items
    .map(
      (item) => `<li><p class="ou-head"><time datetime="${escapeHtml(item.day)}">${escapeHtml(ouDay(item.day, tag))}</time> <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" lang="en">${escapeHtml(item.label)} ↗</a></p>${
        item.added.length ? `<p class="ou-kind">${escapeHtml(t('ouNew'))}</p>${quote(item.added, item.url)}` : ''
      }${item.removed.length ? `<div class="ou-removed"><p class="ou-kind">${escapeHtml(t('ouRemoved'))}</p>${quote(item.removed, item.url)}</div>` : ''}${item.many ? `<p class="meta">${escapeHtml(t('ouMany'))}</p>` : ''}</li>`,
    )
    .join('')
  let status = ''
  if (view.state === 'stale' && view.lastCheck) status = fill(t('ouStale'), { date: ouCheck(view.lastCheck, tag) })
  else if (view.state === 'starting') status = view.startedOn ? fill(t('ouStarting'), { date: ouDay(view.startedOn, tag) }) : t('ouStartingSoon')
  else if (!view.items.length && view.lastCheck) {
    status = fill(t('ouNone'), { date: ouCheck(view.lastCheck, tag) })
    if (view.lastSeen) status += ` ${fill(t('ouLastSeen'), { date: ouDay(view.lastSeen, tag) })}`
  }
  return `<section class="official-updates" id="what-changed" aria-labelledby="what-changed-h">
<h2 id="what-changed-h">${escapeHtml(t('ouTitle'))}</h2>
<p class="meta">${escapeHtml(fill(t('ouIntro'), { n: String(view.pageCount) }))}</p>
${items ? `<ol class="ou-list">${items}</ol>` : ''}
${status ? `<p>${escapeHtml(status)}</p>` : ''}
<p class="meta">${escapeHtml(t('ouNote'))}</p>
</section>`
}

/** Family visit sheet topics in page order, with English headings (mirrors src/data/family/types.ts). */
export const FAMILY_TOPIC_TITLES = {
  seniors: ['familyTopicSeniors', 'Seniors and divyang darshan'],
  mobility: ['familyTopicMobility', 'Wheelchairs, buggies and carrying'],
  children: ['familyTopicChildren', 'Children and infants'],
  food: ['familyTopicFood', 'Meals, veg and Jain food'],
  medical: ['familyTopicMedical', 'Medical help'],
  cloakroom: ['familyTopicCloakroom', 'Cloak room and lockers'],
  footwear: ['familyTopicFootwear', 'Footwear'],
  water: ['familyTopicWater', 'Drinking water'],
}

/**
 * The family visit sheet for one temple: eight topics, each line linked to the official
 * page it rests on; a topic with no official line says so. Headings follow the page's
 * language; the lines stay in English (marked lang="en") until they are translated.
 * Only temple and government sources render (tests also refuse anything else).
 */
export function renderFamilySheet(sheet, temple, { locale = 'en', dict } = {}) {
  if (!sheet?.topics) return ''
  const d = (key, english) => dict?.[key] ?? english
  const official = (src) => src && /^https:\/\//.test(src.url) && (src.kind === 'temple' || src.kind === 'government')
  const ids = Object.keys(FAMILY_TOPIC_TITLES)
  const linesFor = (id) =>
    (sheet.topics[id] ?? [])
      .map((line) => ({ text: line.text, refs: line.src.map((i) => sheet.sources[i]).filter(official) }))
      .filter((line) => line.refs.length)
  const published = ids.filter((id) => linesFor(id).length).length
  const en = locale !== 'en' ? ' lang="en"' : ''
  const topics = ids
    .map((id) => {
      const [key, english] = FAMILY_TOPIC_TITLES[id]
      const lines = linesFor(id)
      const body = lines.length
        ? `<ul${en}>${lines
            .map(
              (line) =>
                `<li>${escapeHtml(line.text)} <span class="fvs-refs">${line.refs
                  .map((ref) => `<a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.label)} ↗</a>`)
                  .join(' · ')}</span></li>`,
            )
            .join('')}</ul>`
        : `<p class="fvs-none">${escapeHtml(d('familyNotPublished', 'Not published on the temple’s official pages. Ask at the temple.'))}</p>`
      return `<div class="fvs-topic${lines.length ? '' : ' fvs-empty'}" id="family-${id}"><h3>${escapeHtml(d(key, english))}</h3>${body}</div>`
    })
    .join('\n')
  const count = d('familySheetCount', '{n} of {total} topics published by official pages').split('{n}').join(String(published)).split('{total}').join(String(ids.length))
  return `<section class="family" id="family" aria-labelledby="family-title">
<h2 id="family-title">${escapeHtml(d('familySheetTitle', 'Family visit sheet'))}</h2>
<p class="guide-intro">${escapeHtml(d('familySheetLead', 'Help for seniors, wheelchair users and children, and what food is served, only as the temple or a government page publishes it. Each line links to its page.'))}</p>
<p class="fvs-count">${escapeHtml(count)}</p>
${locale !== 'en' ? `<p class="fvs-lang">${escapeHtml(d('familySheetEnglish', 'These lines are in English for now.'))}</p>` : ''}
<div class="fvs-grid">
${topics}
</div>
<p class="reviewed">${escapeHtml(d('familySheetChecked', 'Official pages read on {date}. Rules change, so confirm with the temple before you travel.').split('{date}').join(checkedLabel(sheet.checkedOn)))}</p>
</section>`
}

/**
 * Weather and route alerts for hill shrines (src/data/hillAlerts.ts): links to official pages
 * only (IMD, NDMA, state, shrine board). No forecast or warning text of our own.
 */
export function renderHillAlerts(alerts, { t, checkedOn, locale = 'en' }) {
  if (!alerts || !alerts.links?.length) return ''
  const tag = locale === 'en' ? 'en-IN' : `${locale}-IN`
  const noteKey = { season: 'haNoteSeason', pdf: 'haNotePdf', nowcast: 'haNoteNowcast' }
  const groups = [
    ['weather', 'haWeather'],
    ['route', 'haRoute'],
    ['all', 'haAll'],
  ]
    .map(([kind, title]) => {
      const links = alerts.links.filter((link) => link.kind === kind && /^https:\/\//.test(link.url))
      if (!links.length) return ''
      const items = links
        .map((link) => {
          const notes = (link.notes ?? []).map((n) => t(noteKey[n])).filter(Boolean).join(' ')
          return `<li><a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" lang="en">${escapeHtml(link.label)} ↗</a>${notes ? `<br><span class="meta">${escapeHtml(notes)}</span>` : ''}</li>`
        })
        .join('')
      return `<h3>${escapeHtml(t(title))}</h3><ul class="ha-list">${items}</ul>`
    })
    .join('')
  const date = new Intl.DateTimeFormat(tag, { numberingSystem: 'latn', timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${checkedOn}T00:00:00Z`))
  return `<section class="hill-alerts" id="weather-alerts" aria-labelledby="weather-alerts-h">
<h2 id="weather-alerts-h">${escapeHtml(t('haTitle'))}</h2>
<p class="meta">${escapeHtml(t('haIntro'))}</p>
<p><strong>${escapeHtml(fill(t('haArea'), { area: alerts.area }))}</strong></p>
${groups}
<p><strong>${escapeHtml(t('haEmergency'))}</strong></p>
<p class="meta">${escapeHtml(fill(t('haFoot'), { date }))}</p>
</section>`
}

export function renderTemplePage(temple, temples, { lastReviewedLabel, now = new Date(), locale = 'en', dict, names, prose, dressRule, sources, guide, walkthrough, media, updates, hillAlerts, alertsCheckedOn, enDict, chant, family } = {}) {
  const tpl = (key, vars, english) => fill(prose?.templates?.[key] ?? english, vars)
  const d = (key, english) => dict?.[key] ?? english
  const native = names?.temples?.[temple.id]
  const p = prose?.temples?.[temple.id]
  const field = (f) => p?.[f] ?? temple[f]
  const displayName = native?.name ?? temple.name
  const short = native?.short ?? temple.shortName
  const place = native?.place ?? `${temple.city}, ${temple.state}`
  const deity = native?.deity ?? temple.deity
  const canonical = `${SITE_URL}${templePath(locale, temple.id)}`
  const noBooking = temple.domainUnconfirmed || temple.tradition === 'jain'
  const notice = d('siteUnconfirmedBadge', 'Listed site, not confirmed as official · {domain}').replace('{domain}', temple.officialDomain)
  const title = noBooking ? displayName + ' — ' + tpl('guideAll', {}, 'Temple guides') + ' | Darshan Slot' : tpl('guideTitle', { temple: displayName }, `${temple.name} — Darshan Quota, Dress Code & Official Booking | Darshan Slot`)
  const description = noBooking ? [short, place, field('summary'), temple.domainUnconfirmed && notice].filter(Boolean).join(' · ') : tpl('guideDescription', { temple: short, place, domain: temple.officialDomain }, `${temple.shortName}, ${temple.city}: darshan quota status, dress code, ID rules and the ${portalLabel(temple)} (${temple.officialDomain}). Independent guide; book only on the official site.`)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: title,
        url: canonical,
        description,
        inLanguage: locale === 'en' ? 'en-IN' : `${locale}-IN`,
        isPartOf: { '@type': 'WebSite', name: 'Darshan Slot', url: `${SITE_URL}/` },
        about: {
          '@type': 'PlaceOfWorship',
          name: displayName,
          address: { '@type': 'PostalAddress', addressLocality: temple.city, addressRegion: temple.state, addressCountry: 'IN' },
          ...(temple.domainUnconfirmed ? {} : { url: temple.officialUrl }),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Darshan Slot', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: tpl('guideAll', {}, 'Temple guides'), item: `${SITE_URL}${templesIndexPath(locale)}` },
          { '@type': 'ListItem', position: 3, name: short, item: canonical },
        ],
      },
    ],
  }
  const quotas = temple.domainUnconfirmed ? `<p>${escapeHtml(notice)}</p>` : temple.quotas
    .map(
      (rule) => `<article class="quota">
<h3>${escapeHtml(names?.quotaTitles?.[rule.id] ?? rule.title)}</h3>
${statusBlock(rule, now, { label: tpl('guideStatus', {}, 'Status:'), templates: prose?.templates, d })}
<p>${escapeHtml(names?.quotaDetails?.[rule.id] ?? rule.detail)}</p>
<p>${escapeHtml(rule.sourceKind === 'official-notice' && rule.cadence.kind === 'fixed' ? `${d('trustConfirmed', 'Confirmed')}: ${rule.cadence.day} ${MONTHS[rule.cadence.month - 1]} ${rule.cadence.year}, ${timeLabel(rule.cadence.hour, rule.cadence.minute)} · ${names?.forLabels?.[rule.cadence.forLabel] ?? rule.cadence.forLabel}` : cadenceLabel(rule, prose?.templates, (label) => names?.forLabels?.[label] ?? label))}</p>
${rule.source ? `<p class="source"><strong>${escapeHtml(tpl('guideSource', {}, 'Source:'))}</strong> ${escapeHtml(prose?.quotaSources?.[rule.source] ?? rule.source)}${rule.sourceUrl && /^https:\/\//.test(rule.sourceUrl) ? ` · <a href="${escapeHtml(rule.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tpl('guideSourceLink', {}, 'Read the source'))} ↗</a>` : ''}</p>` : ''}
</article>`,
    )
    .join('\n')
  const festivals = temple.peakFestivals
    .map((f) => {
      const name = prose?.festivalNames?.[f.name] ?? f.name
      const level = tpl(`crowd${f.level[0].toUpperCase()}${f.level.slice(1)}`, {}, f.level)
      // A festival on one official day reads as that day, not "6 March to 6 March".
      const line =
        f.start === f.end
          ? tpl('guideFestivalLineDay', { name, start: f.start, level }, `${f.name} (${f.start}) — expected crowd level: ${f.level}. Planning guidance only, not live crowd data.`)
          : tpl('guideFestivalLine', { name, start: f.start, end: f.end, level }, `${f.name} (${f.start} to ${f.end}) — expected crowd level: ${f.level}. Planning guidance only, not live crowd data.`)
      return `<li>${escapeHtml(line)}</li>`
    })
    .join('\n')
  const checklist = (p?.checklist ?? temple.checklist).map((item) => `<li>${escapeHtml(item)}</li>`).join('\n')

  return `${head({ title, description, canonical, locale, alternates: hreflangLinks((l) => templePath(l, temple.id)) })}
<body>
<a class="skip" href="#main">${escapeHtml(d('skipToMain', 'Skip to content'))}</a>
<header><p class="kicker">${escapeHtml(tpl('guideKicker', {}, 'Darshan Slot · independent temple quota guide'))}</p>
<p><a href="/">${escapeHtml(tpl('guideHome', {}, 'Home'))}</a> · <a href="${templesIndexPath(locale)}">${escapeHtml(tpl('guideAll', {}, 'All temple guides'))}</a> · <a href="/?temple=${temple.id}${locale === 'en' ? '' : `&lang=${locale}`}">${escapeHtml(tpl('guidePlanner', {}, 'Open interactive planner'))}</a></p>${langNav(locale, (l) => templePath(l, temple.id))}</header>
<main id="main">
<h1>${escapeHtml(displayName)}</h1>
${locale !== 'en' ? `<p class="orig-name" lang="en">${escapeHtml(temple.name)}</p>` : ''}
<p class="meta">${escapeHtml(place)} · ${escapeHtml(deity)}</p>
<div id="sachet-alert" data-temple-id="${escapeHtml(temple.id)}" aria-live="polite"></div>
${photoFigures(media, displayName, d)}
${chantBlock(chant, d)}
<p>${escapeHtml(field('summary'))}</p>
${guide ? (locale === 'en' ? `<p class="guide-jump"><a href="#guide">Read the full pilgrim guide: timings, darshan, stay, access and more ↓</a></p>` : `<p class="guide-jump" lang="en"><a href="${templePath('en', temple.id)}#guide">Full pilgrim guide (in English) →</a></p>`) : ''}
<p class="official">${temple.domainUnconfirmed ? escapeHtml(notice) : `<a class="btn" href="${escapeHtml(temple.officialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(temple.tradition === 'jain' ? d('jainOfficialPage', 'Official page: {domain} ↗').replace('{domain}', temple.officialDomain) : tpl('guideBookOnly', { domain: temple.officialDomain }, `Book only on the official portal: ${temple.officialDomain} ↗`))}</a>`}</p>
<p>${escapeHtml(field('officialNote'))}</p>
<p class="reviewed">${escapeHtml(noBooking ? d('lastCheckedLine', 'Last checked {date}').replace('{date}', temple.reviewedOn ? checkedLabel(temple.reviewedOn, locale) : lastReviewedLabel) : tpl('guideReviewed', { date: temple.reviewedOn ? checkedLabel(temple.reviewedOn, locale) : lastReviewedLabel }, `Last checked ${temple.reviewedOn ? checkedLabel(temple.reviewedOn) : lastReviewedLabel}. Book only on the official portal above.`))}</p>
${sourceList(sources, d)}

<h2>${escapeHtml(tpl('guideQuotaStatus', {}, 'Darshan quota status'))}</h2>
${quotas || (temple.tradition === 'jain' ? `<p>${escapeHtml(d('jainNoQuota', 'No official page we read lists an online darshan quota for this tirth. Rooms and puja are arranged with the tirth, as the notes below say.'))}</p>` : '')}

${renderHillAlerts(hillAlerts, { t: (key) => dict?.[key] ?? enDict?.[key] ?? key, checkedOn: alertsCheckedOn, locale })}
${renderOfficialUpdates(updates, { t: (key) => dict?.[key] ?? enDict?.[key] ?? key, locale })}

<h2>${escapeHtml(tpl('guideBeforeYouGo', {}, 'Before you go'))}</h2>
<dl>
<dt>${escapeHtml(d('dressCode', 'Dress code'))}</dt><dd>${escapeHtml(field('dressCode'))}${officialDress(dressRule, locale)}</dd>
<dt>${escapeHtml(d('idProof', 'ID proof'))}</dt><dd>${escapeHtml(field('idProof'))}</dd>
<dt>${escapeHtml(d('lockerRules', 'Mobile / camera / locker'))}</dt><dd>${escapeHtml(field('lockerRules'))}</dd>
<dt>${escapeHtml(d('darshanTimings', 'Darshan timings'))}</dt><dd>${escapeHtml(field('darshanTimings'))}</dd>
<dt>${escapeHtml(tpl('guideFreeDarshan', {}, 'Free darshan'))}</dt><dd>${escapeHtml(field('freeDarshan'))}</dd>
<dt>${escapeHtml(tpl('guideBookingNotes', {}, 'Booking notes'))}</dt><dd>${escapeHtml(field('bookingNotes'))}</dd>
<dt>${escapeHtml(d('nearestTrain', 'Nearest railway station'))}</dt><dd>${escapeHtml(field('nearestRail'))}</dd>
<dt>${escapeHtml(d('nearestAirport', 'Nearest airport'))}</dt><dd>${escapeHtml(field('nearestAirport'))}</dd>
<dt>${escapeHtml(tpl('guideCrowdNotes', {}, 'Crowd notes'))}</dt><dd>${escapeHtml(field('crowdNotes'))}</dd>
</dl>

${renderFamilySheet(family, temple, { locale, dict })}
${festivals ? `<h2>${escapeHtml(tpl('guidePeakFestivals', {}, 'Peak festival windows'))}</h2>
<ul>${festivals}</ul>
<p>${escapeHtml(tpl('guideFestivalNote', {}, 'Festival dates come from the Government of India holiday list or the temple’s own calendar; the temple fixes the exact day by its own almanac. Crowd levels are planning guidance, not live data. Confirm on the official portal.'))}</p>
` : ''}
${guide && locale === 'en' ? renderGuide(guide, temple, { walkthrough }) : ''}
<h2>${escapeHtml(d('checklistTitle', 'Devotee checklist'))}</h2>
<ul>${checklist}</ul>

${renderBharatBuildLinks(temple)}
${templeNav(temples, temple.id, locale, names, tpl('guideAll', {}, `All ${temples.length} temple guides`))}
</main>
<footer>
<p><a lang="en" href="/trust/#${temple.id}">Trust Centre · Sources and corrections</a></p>
<p>${escapeHtml(dict?.heroDisclaimer ?? DISCLAIMER)}</p>
<p>Darshan Slot — A Shenick Jain Product · <a href="/">${SITE_HOST}</a>${media ? ` · <a href="/credits/">${escapeHtml(d('mediaCreditsLink', 'Photo and sound credits'))}</a>` : ''}</p>
${MORE_FREE_TOOLS}
</footer>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<script src="/guide-live.js" defer></script>
<script src="/sachet-alerts.js" defer></script>
${chant ? '<script src="/temple-chant.js" defer></script>' : ''}
</body>
</html>
`
}

/**
 * Temple exterior photos from Wikimedia Commons with a visible credit line. `media` is
 * { photos: [{ src, srcset, page, author, licence, licenceUrl }] } built from src/data/media.ts.
 */
function photoFigures(media, name, d) {
  if (!media?.photos?.length) return ''
  const two = media.photos.length > 1
  return `<div class="photos${two ? ' two' : ''}">${media.photos
    .map(
      (p, i) => `<figure><img src="${escapeHtml(p.src)}" srcset="${escapeHtml(p.srcset)}" sizes="${two ? '(max-width: 640px) 50vw, 340px' : '(max-width: 720px) 100vw, 680px'}" width="500" height="333" loading="lazy" decoding="async" alt="${escapeHtml(fill(d(two ? 'photoAltMany' : 'photoAlt', two ? '{name}, outside view {n}' : '{name}, outside view'), { name, n: i + 1 }))}">
<figcaption>${escapeHtml(fill(d('photoCredit', 'Photo: {author}'), { author: p.author }))} · <a href="${escapeHtml(p.licenceUrl)}" rel="license noopener noreferrer" target="_blank">${escapeHtml(p.licence)}</a> · <a href="${escapeHtml(p.page)}" rel="noopener noreferrer" target="_blank">Wikimedia Commons</a></figcaption></figure>`,
    )
    .join('\n')}</div>`
}

/** Play-chant block for a static temple page. The button stays hidden until temple-chant.js runs. */
function chantBlock(chant, d) {
  if (!chant) return ''
  const play = d('chantPlay', 'Play chant')
  const pause = d('chantPause', 'Pause chant')
  const note = d('chantNote', 'A short generated chant for this temple, not a recording from the shrine.')
  return `<section class="temple-chant" data-temple-chant>
<button type="button" class="chant-btn" data-chant-toggle hidden aria-pressed="false" data-play="${escapeHtml(play)}" data-pause="${escapeHtml(pause)}">${escapeHtml(play)}</button>
<audio preload="none" loop playsinline>
<source src="/audio/${escapeHtml(chant.id)}-shenick.mp3" type="audio/mpeg">
</audio>
<p class="chant-native" lang="${escapeHtml(chant.lang)}">${escapeHtml(chant.chantNative)}</p>
<p class="chant-roman">${escapeHtml(chant.chant)}</p>
<p class="chant-note">${escapeHtml(note)}</p>
</section>`
}

/** /credits/: every photo the site shows, with author, licence and source. */
export function renderCreditsPage(temples, { photosFor, chantFor, checkedOn }) {
  const rows = temples
    .map((t) => {
      const photos = photosFor(t.id)
      const chant = chantFor(t.id)
      const photoLines = photos.length
        ? photos
            .map((p) => `<li><img src="${escapeHtml(p.thumb)}" width="120" height="80" loading="lazy" decoding="async" alt=""> Photo: ${escapeHtml(p.author)} · <a href="${escapeHtml(p.licenceUrl)}" rel="license noopener noreferrer" target="_blank">${escapeHtml(p.licence)}</a> · <a href="${escapeHtml(p.page)}" rel="noopener noreferrer" target="_blank">${escapeHtml(p.file)}</a></li>`)
            .join('\n')
        : '<li>No freely licensed photo yet.</li>'
      const chantLine = chant
        ? `<li>Sound: a short generated chant for this temple (${escapeHtml(chant.chant)}). Not a recording from the shrine.</li>`
        : '<li>Sound: none. This page has no chant button.</li>'
      return `<section><h2><a href="/temple/${t.id}/">${escapeHtml(t.shortName)}</a></h2><ul class="credits">${photoLines}\n${chantLine}</ul></section>`
    })
    .join('\n')
  return `${head({ title: 'Photo and sound credits | Darshan Slot', description: 'Authors, licences and sources of every temple photo on Darshan Slot, and a note on the generated temple chants.', canonical: `${SITE_URL}/credits/` })}
<body>
<a class="skip" href="#main">Skip to content</a>
<header><p class="kicker">Darshan Slot · independent temple quota guide</p><p><a href="/">Home</a> · <a href="/temples/">All temple guides</a></p></header>
<main id="main">
<h1>Photo and sound credits</h1>
<p>Every photo here is a freely licensed file on Wikimedia Commons, shown under its licence with its author's name. Photos show temple buildings from outside only, never the deity or the inner sanctum. Files load from Wikimedia's servers. Licences were read on each file's Commons page on ${escapeHtml(checkedOn)}.</p>
<p>Where a temple page offers Play chant, the clip is a short generated chant made for Darshan Slot. It is not a recording from the shrine, and the temple trusts did not make or approve it. The Golden Temple page has no chant.</p>
<p>The temple trusts did not make or approve the photos, and Darshan Slot is not affiliated with any temple. If you made one of these files and want a change, the Commons page of the file shows how to reach you.</p>
${rows}
</main>
<footer><p>Darshan Slot — A Shenick Jain Product · <a href="/">${SITE_HOST}</a></p>
${MORE_FREE_TOOLS}
</footer>
</body>
</html>
`
}

export function renderTemplesIndex(temples, { lastReviewedLabel, locale = 'en', dict, names, prose } = {}) {
  const tpl = (key, vars, english) => fill(prose?.templates?.[key] ?? english, vars)
  const canonical = `${SITE_URL}${templesIndexPath(locale)}`
  const title = tpl('guideIndexTitle', { count: temples.length }, '{count} Temple Darshan Guides — Quota Status & Official Portals | Darshan Slot')
  const description = (dict?.heroSub ?? 'Visit guides for {count} temples. Expected booking dates for Tirumala in IST.').replace('{count}', String(temples.length))
  const item = (t) =>
    `<li><a href="${templePath(locale, t.id)}"><strong>${escapeHtml(names?.temples?.[t.id]?.short ?? t.shortName)}</strong></a> — ${escapeHtml(names?.temples?.[t.id]?.place ?? `${t.city}, ${t.state}`)}${t.domainUnconfirmed ? '' : ' · ' + escapeHtml(t.officialDomain)}</li>`
  const items = temples.filter((t) => t.tradition !== 'jain').map(item).join('\n')
  // Jain tirths get their own list, so the section is easy to find without JavaScript.
  const jain = temples.filter((t) => t.tradition === 'jain')
  const jainBlock = jain.length
    ? `\n<h2 id="jain-tirths">${escapeHtml(dict?.jainTitle ?? 'Jain tirths')}</h2>\n<p>${escapeHtml(dict?.jainIntro ?? 'Popular Jain tirths and derasars, Shwetambar and Digambar. Every fact comes from the tirth’s own trust page or a government page.')}</p>\n<ul class="index-list">${jain.map(item).join('\n')}</ul>`
    : ''
  return `${head({ title, description, canonical, locale, alternates: hreflangLinks((l) => templesIndexPath(l)) })}
<body>
<a class="skip" href="#main">${escapeHtml(dict?.skipToMain ?? 'Skip to content')}</a>
<header><p class="kicker">${escapeHtml(tpl('guideKicker', {}, 'Darshan Slot · independent temple quota guide'))}</p>
<p><a href="/">${escapeHtml(tpl('guideHome', {}, 'Home'))}</a></p>${langNav(locale, (l) => templesIndexPath(l))}</header>
<main id="main">
<h1>${escapeHtml(tpl('guideIndexHeading', {}, 'Temple darshan guides'))}</h1>
<p>${escapeHtml(description)}</p>
<ul class="index-list">${items}</ul>${jainBlock}
</main>
<footer><p>${escapeHtml(dict?.heroDisclaimer ?? DISCLAIMER)}</p>
${MORE_FREE_TOOLS}
</footer>
</body>
</html>
`
}

export function festivalsPath(locale) {
  return locale === 'en' ? '/festivals/' : `/${locale}/festivals/`
}
export function festivalIcsPath(id, locale) {
  return locale === 'en' ? `/calendar/festivals/${id}.ics` : `/calendar/${locale}/festivals/${id}.ics`
}

function istTodayIso(now) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

function festDate(iso, locale, opts) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat(`${locale}-IN`, { timeZone: 'UTC', numberingSystem: 'latn', ...opts }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** Shared words for one festival, used by the page and its calendar file. */
export function festivalText(festival, { dict, names, temples, sources }) {
  const t = (key, vars = {}) => fill(dict[key], vars)
  const name = t(`festName_${festival.id}`)
  const templeNames = festival.templeIds.map((id) => names?.temples?.[id]?.short ?? temples.find((x) => x.id === id)?.shortName ?? id)
  const trust = t(festival.trust === 'reported' ? 'trustReported' : festival.trust === 'confirmed' ? 'trustConfirmed' : 'trustExpected')
  const sourceLabel = t(`festSrc_${festival.sourceId}`)
  return {
    name,
    templeNames,
    trust,
    sourceLabel,
    source: sources[festival.sourceId],
    calendar: {
      summary: `${trust}: ${name} (${templeNames.join(', ')})`,
      lines: [t('festRushNote'), t('festIcsCheck'), t('calSource', { source: sourceLabel })],
    },
  }
}

/**
 * The full festival list: one static page per language. Explanations are said once at the top.
 * /festivals.js (optional, ~1 KB) adds the temple filter and hides days that have passed.
 */
export function renderFestivalsPage({ festivals, awaiting, sources, temples, reviewedOn, googleUrl, locale = 'en', dict, names, prose, now = new Date() }) {
  const t = (key, vars = {}) => fill(dict[key], vars)
  const tpl = (key, vars, english) => fill(prose?.templates?.[key] ?? english, vars)
  const canonical = `${SITE_URL}${festivalsPath(locale)}`
  const today = istTodayIso(now)
  const shown = festivals.filter((f) => (f.end ?? f.start) >= today).sort((a, b) => a.start.localeCompare(b.start))
  const templeShort = (id) => names?.temples?.[id]?.short ?? temples.find((x) => x.id === id)?.shortName ?? id
  const filterIds = temples.map((x) => x.id).filter((id) => shown.some((f) => f.templeIds.includes(id)) || awaiting.some((a) => a.templeId === id))

  const months = []
  for (const f of shown) {
    const key = f.start.slice(0, 7)
    if (months.at(-1)?.key !== key) months.push({ key, items: [] })
    months.at(-1).items.push(f)
  }
  const row = (f) => {
    const text = festivalText(f, { dict, names, temples, sources })
    const end = f.end ?? f.start
    const when = end === f.start
      ? festDate(f.start, locale, { weekday: 'short', day: 'numeric', month: 'long' })
      : `${festDate(f.start, locale, { weekday: 'short', day: 'numeric', month: 'short' })} – ${festDate(end, locale, { weekday: 'short', day: 'numeric', month: 'short' })}`
    const icon = f.trust === 'reported' ? '!' : '◷'
    const templeLinks = f.templeIds.map((id) => `<a href="${templePath(locale, id)}">${escapeHtml(templeShort(id))}</a>`).join(' · ')
    return `<li class="fest" data-temples="${f.templeIds.join(' ')}" data-end="${end}">
<h3>${escapeHtml(text.name)}</h3>${locale !== 'en' ? `\n<p class="orig-name" lang="en">${escapeHtml(f.name)}</p>` : ''}
<p class="meta"><strong>${escapeHtml(when)}</strong> · <span class="status">${icon} ${escapeHtml(text.trust)}</span></p>
<p>${templeLinks}</p>
<p class="source"><a href="${escapeHtml(text.source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('calSource', { source: text.sourceLabel }))} ↗</a></p>
<p class="fest-actions"><a href="${festivalIcsPath(f.id, locale)}" download>${escapeHtml(t('downloadIcs'))}</a> · <a href="${escapeHtml(googleUrl(f, text.source, text.calendar))}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('addGoogleCalendar'))} ↗</a></p>
</li>`
  }
  const monthHtml = months
    .map((m) => `<section class="fest-month"><h2>${escapeHtml(festDate(`${m.key}-15`, locale, { month: 'long', year: 'numeric' }))}</h2>
<ul class="fest-list">
${m.items.map(row).join('\n')}
</ul></section>`)
    .join('\n')
  const awaitingHtml = awaiting.length
    ? `<section class="fest-month fest-undated"><h2>${escapeHtml(t('festAwaitingSummary', { n: '\u0000' })).replace('\u0000', `<span class="undated-count">${awaiting.length}</span>`)}</h2>
<p>${escapeHtml(t('festAwaitingNote'))}</p>
<ul>
${awaiting
  .map((a) => {
    const temple = temples.find((x) => x.id === a.templeId)
    if (temple.domainUnconfirmed) return `<li data-temples="${a.templeId}"><strong>${escapeHtml(templeShort(a.templeId))}:</strong> ${escapeHtml(t(`festAwait_${a.id}`))}. ${escapeHtml(t('checkerUnconfirmedTitle'))}</li>`
    return `<li data-temples="${a.templeId}"><strong>${escapeHtml(templeShort(a.templeId))}:</strong> ${escapeHtml(t(`festAwait_${a.id}`))}. <a href="${escapeHtml(temple.officialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('calCheckDomain', { domain: temple.officialDomain }))}</a></li>`
  })
  .join('\n')}
</ul></section>`
    : ''
  const options = filterIds.map((id) => `<option value="${id}">${escapeHtml(templeShort(id))}</option>`).join('')
  const title = `${t('festTitle')} | Darshan Slot`
  return `${head({ title, description: t('festPageMeta', { n: temples.length }), canonical, locale, alternates: hreflangLinks((l) => festivalsPath(l)) })}
<body>
<a class="skip" href="#main">${escapeHtml(dict.skipToMain ?? 'Skip to content')}</a>
<header><p class="kicker">${escapeHtml(tpl('guideKicker', {}, 'Darshan Slot · independent temple quota guide'))}</p>
<p><a href="/${locale === 'en' ? '' : `?lang=${locale}`}">${escapeHtml(tpl('guideHome', {}, 'Home'))}</a> · <a href="${templesIndexPath(locale)}">${escapeHtml(tpl('guideAll', {}, 'All temple guides'))}</a></p>${langNav(locale, (l) => festivalsPath(l))}</header>
<main id="main">
<h1>${escapeHtml(t('festTitle'))}</h1>
<p>${escapeHtml(t('festIntro'))}</p>
<p class="note">${escapeHtml(t('festExpectedNote'))} ${escapeHtml(t('festReviewed', { date: festDate(reviewedOn, locale, { day: 'numeric', month: 'short', year: 'numeric' }) }))}</p>
<p class="fest-filter" hidden><label for="fest-filter">${escapeHtml(t('festFilterLabel'))}</label> <select id="fest-filter"><option value="all">${escapeHtml(t('festFilterAll'))}</option>${options}</select></p>
${monthHtml}
${awaitingHtml}
</main>
<footer><p>${escapeHtml(dict?.heroDisclaimer ?? DISCLAIMER)}</p>
${MORE_FREE_TOOLS}
</footer>
<script src="/festivals.js" defer></script>
</body>
</html>
`
}

export function renderSitemap(temples) {
  const urls = [
    { loc: `${SITE_URL}/trust/`, priority: '0.7' },
    { loc: `${SITE_URL}/`, priority: '1.0' },
    { loc: `${SITE_URL}/ttd-alerts/`, priority: '0.9' },
    ...LOCALES.map((l) => ({ loc: `${SITE_URL}${templesIndexPath(l)}`, priority: '0.9' })),
    ...LOCALES.map((l) => ({ loc: `${SITE_URL}${festivalsPath(l)}`, priority: '0.8' })),
    ...LOCALES.flatMap((l) =>
      temples.map((t) => ({ loc: `${SITE_URL}${templePath(l, t.id)}`, priority: t.flagship ? '0.9' : '0.8' })),
    ),
  ]
  const body = urls
    .map((u) => `  <url>
    <loc>${u.loc}</loc>
    <priority>${u.priority}</priority>
  </url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
}

/** Static content for the home #root; React replaces it when the app loads. */
export function renderHomeFallback(temples, { lastReviewedLabel } = {}) {
  const items = temples
    .map(
      (t) => `<li><a href="/temple/${t.id}/">${escapeHtml(t.shortName)}</a> — ${escapeHtml(t.city)}, ${escapeHtml(t.state)} · ${portalLabel(t)}: ${escapeHtml(t.officialDomain)}</li>`,
    )
    .join('\n')
  // index.html already holds the header, h1, hero and <main>; this only fills #root inside main.
  return `<div class="static-fallback">
<h2>Darshan Slot — temple darshan quota calendar</h2>
<p>Expected quota patterns, crowd planner, dress code, ID rules, fake-site checker and calendar reminders for ${temples.length} major Indian shrines. Zero brokers, zero login, free.</p>
<p>${escapeHtml(DISCLAIMER)}</p>
<p>Rules last reviewed ${escapeHtml(lastReviewedLabel)}. The interactive planner needs JavaScript; every temple guide below works without it.</p>
<h2>Temple guides</h2>
<ul>${items}</ul>
</div>`
}

export const TEMPLE_CSS = `.photos{display:grid;gap:10px;margin:12px 0}.photos.two{grid-template-columns:1fr 1fr}.photos figure{margin:0}.photos img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;object-position:center 35%;border-radius:12px;background:var(--line)}.photos.two img{aspect-ratio:4/3}.photos figcaption{font-size:.78rem;color:var(--muted);margin-top:4px;overflow-wrap:anywhere}ul.credits{list-style:none;padding:0}ul.credits li{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0;overflow-wrap:anywhere}ul.credits img{border-radius:6px;object-fit:cover;background:var(--line)}
:root{--ivory:#FAF7EF;--paper:#FFFDF8;--ink:#111C30;--muted:#5A5F6E;--maroon:#792F39;--gold:#C6A15B;--gold-ink:#7C5E22;--tulsi:#355E4B;--line:#E7DFCD;--display:"Cormorant Garamond","Tiro Devanagari Hindi",Georgia,serif;--body:"Mukta","Noto Sans Tamil","Noto Sans Telugu","Noto Sans Devanagari","Noto Sans Kannada","Noto Sans Bengali",system-ui,sans-serif;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--ivory:#0B1322;--paper:#111C30;--ink:#F3EEE2;--muted:#B5B9C6;--maroon:#E7B7BE;--gold:#D9B977;--gold-ink:#D9B977;--line:#24314A;color-scheme:dark}}
:root[data-theme="dark"]{--ivory:#0B1322;--paper:#111C30;--ink:#F3EEE2;--muted:#B5B9C6;--maroon:#E7B7BE;--gold:#D9B977;--gold-ink:#D9B977;--line:#24314A;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font-family:var(--body);line-height:1.65;font-size:17px}
header,main,footer{max-width:760px;margin:0 auto;padding:16px}
h1{font-family:var(--display);font-weight:600;font-size:clamp(2.2rem,1.6rem + 3vw,3.4rem);line-height:1.05;letter-spacing:-.01em;color:var(--ink)}h2{font-family:var(--display);font-weight:600;font-size:1.8rem;line-height:1.15}h2{margin-top:32px}h3{margin-bottom:4px}
a{color:var(--maroon);font-weight:600}a:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.kicker{text-transform:uppercase;letter-spacing:.08em;font-size:13px;color:var(--muted);font-weight:700}
.meta,.reviewed,.source{color:var(--muted)}
.btn{display:inline-flex;align-items:center;min-height:44px;padding:10px 18px;background:var(--maroon);color:var(--paper);border-radius:999px;text-decoration:none}
.temple-chant{margin:14px 0 8px;padding:12px 14px;background:var(--paper);border:1px solid var(--line);border-radius:14px}
.chant-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;min-width:9.5rem;padding:10px 18px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}
.chant-btn:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.chant-btn[aria-pressed="true"]{border-color:var(--gold);background:var(--ivory)}
.chant-native{margin:10px 0 0;font-size:1.15rem}
.chant-roman,.chant-note{margin:4px 0 0;color:var(--muted);font-size:.95rem}
.quota{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:12px 0}
.status{margin:4px 0}
dt{font-weight:700;margin-top:14px}dd{margin:2px 0 0}
.temple-nav,.index-list{line-height:2}
.temple-nav a,.index-list a{display:inline-flex;align-items:center;min-height:44px}
.skip{position:absolute;left:-9999px}.skip:focus{left:16px;top:16px;background:var(--paper);padding:10px 16px;z-index:1}
footer{border-top:1px solid var(--line);color:var(--muted);font-size:14px}
.more-free-tools{margin-top:12px}.more-free-tools summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}.more-free-tools ul{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:10px}.more-free-tools li{overflow-wrap:anywhere}.more-free-tools a{display:inline-flex;align-items:center;min-height:44px}@media (min-width:720px){.more-free-tools ul{grid-template-columns:1fr 1fr}}
.note{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.fest-list{list-style:none;padding:0;margin:0}.fest{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin:10px 0}
.fest h3{margin:0}.fest p{margin:4px 0}.fest a,.fest-undated a{display:inline-flex;align-items:center;min-height:44px}
.orig-name{color:var(--muted);font-size:14px}
.fest-filter select{min-height:44px;font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--line);background:var(--paper);color:var(--ink)}
.guide-jump a{display:inline-flex;align-items:center;min-height:44px}
.guide{margin-top:40px;padding-top:4px;border-top:2px solid var(--line)}
.guide-intro{color:var(--muted)}
.guide-toc{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:8px 16px}
.guide-toc ol{margin:0;padding-left:20px;columns:2;column-gap:24px}
.guide-toc a{display:inline-flex;align-items:center;min-height:44px}
@media (max-width:520px){.guide-toc ol{columns:1}}
.guide-sec{scroll-margin-top:12px;margin-top:28px}
.guide-sec h3{font-family:var(--display);font-weight:600;font-size:1.6rem;color:var(--ink)}
.guide-sec h4{margin:16px 0 4px}
.guide-know{background:var(--paper);border:1px solid var(--line);border-left:4px solid var(--gold);border-radius:14px;padding:4px 16px 8px}
.guide-sec details:not(.guide-evidence){background:var(--paper);border:1px solid var(--line);border-radius:12px;margin:8px 0;padding:0 14px}
.guide-sec details:not(.guide-evidence)>summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}

details.guide-evidence { color: var(--muted); overflow-wrap: anywhere; font-size: 14px; }
details.guide-evidence > summary { display: list-item; min-height: 44px; padding: 10px 0; cursor: pointer; font-size: 14px; font-weight: 600; line-height: 1.5; }
details.guide-evidence > summary:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
details.guide-evidence a { text-decoration: underline; text-underline-offset: 3px; }
details.guide-evidence p { margin: 0 0 10px; }

.family{margin-top:32px}.fvs-count{font-weight:600}.fvs-lang{color:var(--muted);font-size:15px}
.fvs-grid{display:grid;gap:12px;grid-template-columns:1fr}@media (min-width:720px){.fvs-grid{grid-template-columns:1fr 1fr}}
.fvs-topic{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:4px 16px 8px}
.fvs-topic h3{font-size:1.05rem;margin:12px 0 6px}.fvs-topic ul{margin:0;padding-left:20px}.fvs-topic li{margin:6px 0}
.fvs-refs{font-size:14px;color:var(--muted)}.fvs-refs a{color:var(--muted);overflow-wrap:anywhere}
.fvs-empty{background:transparent;border-style:dashed}.fvs-none{color:var(--muted);margin:4px 0 8px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
header{border-bottom:1px solid var(--line)}header::after{content:"";display:block;width:56px;height:2px;margin-top:12px;background:var(--gold)}
.quota,.fest,.note,.guide-toc,.guide-know,.guide-sec details:not(.guide-evidence){box-shadow:0 1px 2px rgba(17,28,48,.05),0 6px 18px rgba(17,28,48,.05)}

.hill-alerts{margin:24px 0;padding:14px 16px;border:1px solid var(--line);border-left:4px solid var(--maroon);border-radius:14px;background:var(--paper)}.hill-alerts h2{margin-top:0}.hill-alerts h3{margin:12px 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}.ha-list{list-style:none;margin:0;padding:0}.ha-list li{padding:4px 0}.ha-list a{font-weight:600;overflow-wrap:anywhere}
.sachet-alert{margin:16px 0;padding:12px 14px;border:1px solid var(--line);border-left:4px solid #0072B2;border-radius:14px;background:var(--paper)}.sachet-alert h2{margin:0 0 6px;font-size:1.15rem}.sachet-kicker{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}.sachet-unavailable{margin:8px 0;font-size:14px;color:var(--muted)}
.official-updates{margin:24px 0;padding:14px 16px;border:1px solid var(--line);border-radius:14px;background:var(--paper)}.official-updates h2{margin-top:0}.ou-list{list-style:none;margin:10px 0 0;padding:0}.ou-list li{border-top:1px solid var(--line);padding:10px 0}.ou-list li:first-child{border-top:0;padding-top:0}.ou-head{margin:0;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}.ou-head time{font-weight:700;color:var(--maroon)}.ou-head a{overflow-wrap:anywhere}.ou-kind{margin:8px 0 2px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}.official-updates blockquote{margin:4px 0;padding:2px 0 2px 10px;border-left:3px solid var(--gold);overflow-wrap:anywhere}.official-updates blockquote p{margin:0}.ou-removed blockquote{border-left-color:var(--line);color:var(--muted);text-decoration:line-through}`

/** The home page's schema.org ItemList, built from the dataset so it never drifts from TEMPLES. */
export const ITEMLIST_PLACEHOLDER = '"numberOfItems": 0,\n            "itemListElement": []'
export function renderItemList(temples) {
  const items = temples.map((t, i) =>
    JSON.stringify({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${SITE_URL}/temple/${t.id}/` }),
  )
  return `"numberOfItems": ${temples.length},\n            "itemListElement": [\n              ${items.join(',\n              ')}\n            ]`
}

/** index.html's static (no-JS, crawler) text names the temple count; keep it equal to the dataset. */
export function fillTempleCounts(html, count) {
  return html
    .replace(/\b\d+ major Indian (pilgrimage )?shrines/g, (_m, p) => `${count} major Indian ${p ?? ''}shrines`)
    .replace(/for \d+ temples\./g, `for ${count} temples.`)
    .replace(/(data-i18n="navTemples">)\d+ temples/g, `$1${count} temples`)
}

/**
 * The file list behind "Save for offline" (src/lib/offlinePack.ts), from Vite's build manifest.
 * shell: the page and every chunk that is not one temple's guide or one language's text.
 * temples: each temple's guide chunk and its static guide pages. locales: each language's chunks.
 */
export function buildOfflineManifest(viteManifest, templeIds, locales) {
  const chunkFiles = (key, seen = new Set()) => {
    const entry = viteManifest[key]
    if (!entry || seen.has(key)) return []
    seen.add(key)
    const own = [entry.file, ...(entry.css ?? []), ...(entry.assets ?? [])].map((f) => `/${f}`)
    return [...own, ...(entry.imports ?? []).flatMap((k) => chunkFiles(k, seen))]
  }
  const entryKey = Object.keys(viteManifest).find((k) => viteManifest[k].isEntry)
  if (!entryKey) throw new Error('Vite manifest has no entry')
  const guideKey = (id) => `src/data/guides/${id}.ts`
  const localeKeys = (l) => [`src/i18n/${l}.ts`, `src/i18n/names-${l}.ts`, `src/i18n/prose-${l}.ts`]
  const special = new Set([...templeIds.map(guideKey), ...locales.flatMap(localeKeys)])
  const shell = new Set(['/', '/theme-init.js', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png', '/temple.css', '/guide-live.js'])
  for (const f of chunkFiles(entryKey)) shell.add(f)
  for (const key of Object.keys(viteManifest)) {
    if (special.has(key) || key === entryKey) continue
    for (const f of chunkFiles(key)) shell.add(f)
  }
  const temples = {}
  for (const id of templeIds) {
    const files = chunkFiles(guideKey(id)).filter((f) => !shell.has(f))
    temples[id] = { files, pages: Object.fromEntries(locales.map((l) => [l, templePath(l, id)])) }
  }
  const localeFiles = {}
  for (const l of locales) {
    if (l === 'en') continue
    localeFiles[l] = [...new Set(localeKeys(l).flatMap((k) => chunkFiles(k)))].filter((f) => !shell.has(f))
  }
  return { build: viteManifest[entryKey].file, shell: [...shell], temples, locales: localeFiles }
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const dist = join(root, 'dist')
  const { TEMPLES, DATA_LAST_REVIEWED, DATA_LAST_REVIEWED_LABEL } = await import(
    pathToFileURL(join(root, 'src/data/temples.ts')).href
  )
  if (!Array.isArray(TEMPLES) || TEMPLES.length === 0) throw new Error('No temples loaded for prerender')
  const { DRESS_RULES } = await import(pathToFileURL(join(root, 'src/data/devotee.ts')).href)
  const { TEMPLE_SOURCES } = await import(pathToFileURL(join(root, 'src/data/sources.ts')).href)
  const { GUIDES } = await import(pathToFileURL(join(root, 'src/data/guides/index.ts')).href)
  const { FAMILY_SHEETS } = await import(pathToFileURL(join(root, 'src/data/family/index.ts')).href)
  const { WALKTHROUGHS } = await import(pathToFileURL(join(root, 'src/data/walkthroughs.ts')).href)
  const { PUBLISHED_HOURS, VISIT_RULES } = await import(pathToFileURL(join(root, 'src/data/devotee.ts')).href)
  const { officialPagesFor, templeUpdates } = await import(pathToFileURL(join(root, 'src/lib/officialUpdates.ts')).href)
  const officialLog = JSON.parse(await readFile(join(root, 'src/data/official-updates.json'), 'utf8'))
  const { HILL_ALERTS, ALERTS_CHECKED_ON } = await import(pathToFileURL(join(root, 'src/data/hillAlerts.ts')).href)
  const { TEMPLE_DISTRICTS, STATE_ALIASES } = await import(pathToFileURL(join(root, 'src/data/templeDistricts.ts')).href)
  const extraSources = [...DRESS_RULES, ...PUBLISHED_HOURS, ...VISIT_RULES].map((entry) => ({ templeId: entry.templeId, source: entry.source }))
  const { en: enDict } = await import(pathToFileURL(join(root, 'src/i18n/en.ts')).href)
  const builtAt = new Date()
  const { trustCentre } = await import('./trust-centre.mjs')
  const trustHead = head({
    title: 'Trust Centre | Darshan Slot',
    description: 'Explore guide coverage, source checks, overdue reviews and corrections for each temple.',
    canonical: SITE_URL + '/trust/',
    trust: true,
  })
  await mkdir(join(dist, 'trust'), { recursive: true })
  await writeFile(join(dist, 'trust/index.html'), trustCentre({
    temples: TEMPLES, guides: GUIDES, now: builtAt, head: trustHead, escapeHtml, checkedLabel,
  }))
  const { TEMPLE_MEDIA, MEDIA_CHECKED_ON } = await import(pathToFileURL(join(root, 'src/data/media.ts')).href)
  const { templeChantFor } = await import(pathToFileURL(join(root, 'src/data/templeChants.ts')).href)
  const ML = await import(pathToFileURL(join(root, 'src/lib/media.ts')).href)
  const photosFor = (id) =>
    (TEMPLE_MEDIA[id]?.photos ?? []).map((p) => ({
      file: p.file.replaceAll('_', ' '),
      src: ML.commonsThumb(p, 500),
      thumb: ML.commonsThumb(p, 250),
      srcset: ML.commonsSrcSet(p),
      page: ML.commonsPage(p),
      author: p.author,
      licence: ML.licenceLabel(p),
      licenceUrl: ML.licenceUrl(p),
    }))
  const chantFor = (id) => templeChantFor(id)

  // Localized static guides: /<lang>/temple/<id>/ + /<lang>/temples/ for
  // ta/te/hi/kn/mr/bn, fully translated prose + chrome, hreflang alternates.
  const localeData = { en: {} }
  for (const locale of LOCALES.slice(1)) {
    const cap = locale[0].toUpperCase() + locale.slice(1)
    const [dictModule, namesModule, proseModule] = await Promise.all([
      import(pathToFileURL(join(root, `src/i18n/${locale}.ts`)).href),
      import(pathToFileURL(join(root, `src/i18n/names-${locale}.ts`)).href),
      import(pathToFileURL(join(root, `src/i18n/prose-${locale}.ts`)).href),
    ])
    localeData[locale] = {
      dict: dictModule[locale],
      names: namesModule[`names${cap}`],
      prose: proseModule[`prose${cap}`],
    }
    if (!localeData[locale].prose) throw new Error(`Missing prose overlay for ${locale}`)
  }

  for (const locale of LOCALES) {
    const data = localeData[locale]
    for (const temple of TEMPLES) {
      const dir = locale === 'en' ? join(dist, 'temple', temple.id) : join(dist, locale, 'temple', temple.id)
      await mkdir(dir, { recursive: true })
      await writeFile(
        join(dir, 'index.html'),
        renderTemplePage(temple, TEMPLES, {
          lastReviewedLabel: locale === 'en' ? DATA_LAST_REVIEWED_LABEL : checkedLabel(DATA_LAST_REVIEWED, locale),
          locale,
          ...data,
          dressRule: DRESS_RULES.find((rule) => rule.templeId === temple.id),
          sources: TEMPLE_SOURCES[temple.id],
          media: { photos: photosFor(temple.id) },
          chant: templeChantFor(temple.id),
          guide: GUIDES.find((g) => g.templeId === temple.id),
          family: FAMILY_SHEETS.find((f) => f.templeId === temple.id),
          walkthrough: WALKTHROUGHS.find((w) => w.templeId === temple.id),
          updates: templeUpdates(officialLog, temple.id, officialPagesFor(temple, TEMPLE_SOURCES[temple.id], extraSources), builtAt),
          hillAlerts: HILL_ALERTS[temple.id],
          alertsCheckedOn: ALERTS_CHECKED_ON,
          enDict,
        }),
      )
    }
    const indexDir = locale === 'en' ? join(dist, 'temples') : join(dist, locale, 'temples')
    await mkdir(indexDir, { recursive: true })
    await writeFile(
      join(indexDir, 'index.html'),
      renderTemplesIndex(TEMPLES, { lastReviewedLabel: locale === 'en' ? DATA_LAST_REVIEWED_LABEL : checkedLabel(DATA_LAST_REVIEWED, locale), locale, ...data }),
    )
  }
  // Festival calendar: /festivals/ per language plus one .ics per festival per language.
  const { FESTIVALS, FESTIVALS_AWAITING, FESTIVAL_SOURCES, FESTIVALS_REVIEWED_ON } = await import(pathToFileURL(join(root, 'src/data/festivals.ts')).href)
  const { buildFestivalIcs, festivalGoogleUrl } = await import(pathToFileURL(join(root, 'src/lib/festivalIcs.ts')).href)
  const { en } = await import(pathToFileURL(join(root, 'src/i18n/en.ts')).href)
  const built = new Date()
  for (const locale of LOCALES) {
    const data = locale === 'en' ? { dict: en } : localeData[locale]
    const pageDir = join(dist, festivalsPath(locale).slice(1))
    await mkdir(pageDir, { recursive: true })
    await writeFile(
      join(pageDir, 'index.html'),
      renderFestivalsPage({
        festivals: FESTIVALS,
        awaiting: FESTIVALS_AWAITING,
        sources: FESTIVAL_SOURCES,
        temples: TEMPLES,
        reviewedOn: FESTIVALS_REVIEWED_ON,
        googleUrl: festivalGoogleUrl,
        locale,
        ...data,
        now: built,
      }),
    )
    const icsDir = join(dist, dirname(festivalIcsPath('x', locale)).slice(1))
    await mkdir(icsDir, { recursive: true })
    for (const festival of FESTIVALS) {
      const text = festivalText(festival, { dict: data.dict, names: data.names, temples: TEMPLES, sources: FESTIVAL_SOURCES })
      await writeFile(join(dist, festivalIcsPath(festival.id, locale).slice(1)), buildFestivalIcs(festival, text.source, text.calendar, SITE_URL, built))
    }
  }

  await writeFile(join(dist, 'temple.css'), TEMPLE_CSS)
  await writeFile(join(dist, 'sachet-districts.json'), JSON.stringify({ temples: TEMPLE_DISTRICTS, states: STATE_ALIASES }))
  await mkdir(join(dist, 'credits'), { recursive: true })
  await writeFile(join(dist, 'credits', 'index.html'), renderCreditsPage(TEMPLES, { photosFor, chantFor, checkedOn: MEDIA_CHECKED_ON }))
  await writeFile(join(dist, 'sitemap.xml'), renderSitemap(TEMPLES))

  const indexPath = join(dist, 'index.html')
  const indexHtml = await readFile(indexPath, 'utf8')
  if (!indexHtml.includes('<div id="root"></div>')) throw new Error('dist/index.html #root placeholder not found')
  if (!indexHtml.includes(ITEMLIST_PLACEHOLDER)) throw new Error('dist/index.html ItemList placeholder not found')
  await writeFile(
    indexPath,
    fillTempleCounts(
      indexHtml
        .replace('<div id="root"></div>', `<div id="root">${renderHomeFallback(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })}</div>`)
        .replace(ITEMLIST_PLACEHOLDER, renderItemList(TEMPLES)),
      TEMPLES.length,
    ),
  )

  // robots.txt and sw.js ship from public/ with a __SITE_URL__ placeholder.
  for (const name of ['robots.txt', 'sw.js']) {
    const filePath = join(dist, name)
    const text = await readFile(filePath, 'utf8')
    if (!text.includes('__SITE_URL__')) throw new Error(`dist/${name} has no __SITE_URL__ placeholder`)
    await writeFile(filePath, text.replaceAll('__SITE_URL__', SITE_URL))
  }

  const alertsDir = join(dist, 'ttd-alerts')
  await mkdir(alertsDir, { recursive: true })
  const alertsTitle = en.ttdAlertsMetaTitle
  const alertsDescription = en.ttdAlertsMetaDescription
  const alertsHtml = (await readFile(indexPath, 'utf8'))
    .replace(/<title>[^<]*<\/title>/, `<title>${alertsTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${alertsDescription}" />`,
    )
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${alertsTitle}" />`)
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${alertsDescription}" />`,
    )
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${SITE_URL}/ttd-alerts/" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE_URL}/ttd-alerts/" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${alertsTitle}" />`)
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${alertsDescription}" />`,
    )
  if (!alertsHtml.includes(`${SITE_URL}/ttd-alerts/`)) throw new Error('TTD alerts page SEO tags were not written')
  const tirumala = TEMPLES.find((temple) => temple.id === 'tirumala')
  const quotaItems = (tirumala?.quotas ?? [])
    .map((rule) => `<li>${escapeHtml(rule.title)} — ${rule.sourceKind === 'official-notice' && rule.cadence.kind === 'fixed' ? 'date only if still upcoming and published' : 'expected or not announced; the live page labels each one'}</li>`)
    .join('')
  const alertsFallback = `<div class="static-fallback"><h2>TTD release-day alerts</h2><p>Live countdowns need JavaScript. Dates come from Darshan Slot’s Tirumala rules, last reviewed ${escapeHtml(DATA_LAST_REVIEWED_LABEL)}. A date that TTD has not published is shown only as expected and unconfirmed, or as “date not announced yet”.</p><p>Official booking: <a href="https://ttdevasthanams.ap.gov.in">ttdevasthanams.ap.gov.in</a>. Notices: <a href="https://news.tirumala.org/">news.tirumala.org</a>.</p><ul>${quotaItems}</ul><p>${escapeHtml(DISCLAIMER)}</p></div>`
  const alertsWithFallback = alertsHtml.replace(/<div id="root">[\s\S]*?<\/div>\s*<\/main>/, `<div id="root">${alertsFallback}</div></main>`)
  if (!alertsWithFallback.includes('TTD release-day alerts')) throw new Error('TTD alerts fallback was not written')
  await writeFile(join(alertsDir, 'index.html'), alertsWithFallback)

  const swPath = join(dist, 'sw.js')
  const sw = await readFile(swPath, 'utf8')
  const precache = ['/', '/ttd-alerts/', '/theme-init.js', '/temples/', '/festivals/', '/festivals.js', '/temple.css', '/guide-live.js', '/sachet-alerts.js', '/sachet-districts.json', '/temple-chant.js', ...TEMPLES.map((t) => `/temple/${t.id}/`)]
  if (!sw.includes('/*__PRECACHE__*/[]')) throw new Error('dist/sw.js precache placeholder not found')
  await writeFile(swPath, sw.replace('/*__PRECACHE__*/[]', JSON.stringify(precache)))

  // "Save for offline" file list, then drop Vite's manifest so it is not published.
  const viteManifestPath = join(dist, '.vite', 'manifest.json')
  const viteManifest = JSON.parse(await readFile(viteManifestPath, 'utf8'))
  const offline = buildOfflineManifest(viteManifest, TEMPLES.map((t) => t.id), LOCALES)
  await writeFile(join(dist, 'offline-pack.json'), JSON.stringify(offline))
  await rm(join(dist, '.vite'), { recursive: true, force: true })

  console.log(`Prerendered ${TEMPLES.length} temple pages x ${LOCALES.length} languages + indexes, festival pages and calendar files, sitemap, home fallback, SW precache (English guides only; localized guides cached on visit).`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
