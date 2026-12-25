import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactNode } from 'react'
import { TEMPLES } from '../data/temples'
import { formatIstDateTime } from '../lib/ist'
import { upcomingQuotas } from '../lib/quota'
import { SITE_URL } from '../lib/site'
import { DATASET_REVIEWED_ON, formatReviewedOn, quotaTrust, templeReviewedOn } from '../lib/trust'
import type { Temple } from '../types'
import { describeCadence } from './describe'

export const DISCLAIMER =
  'Darshan Slot is an independent, free planning guide. It is not run by, endorsed by or affiliated with any temple trust, devasthanam or government body, and it never sells tickets or takes payments. Book only on the official portal.'

export function templePath(id: string): string {
  return `/temples/${id}/`
}

/** JSON for a <script type="application/ld+json"> block; escapes "<" so content can never close the tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const STATIC_CSS = `
:root{--ivory:#faf7f2;--paper:#fffdf9;--maroon:#7a1f2b;--saffron:#b45309;--ink:#2a211c;--muted:#6b5b50;--line:#e4d5c3}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--ivory);color:var(--ink);font:16px/1.6 "Source Sans 3",system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif}
a{color:var(--maroon)}.skip{position:absolute;left:-999px;top:8px;background:var(--maroon);color:#fff;padding:10px 14px;border-radius:10px}.skip:focus{left:12px}a:focus-visible,summary:focus-visible{outline:3px solid var(--saffron);outline-offset:2px}
.wrap{max-width:860px;margin:0 auto;padding:20px 16px 48px}
header.site{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:12px}
header.site a.brand{font-weight:700;font-size:1.25rem;text-decoration:none;font-family:"Cormorant Garamond",Georgia,serif}
nav.crumbs{font-size:.9rem;color:var(--muted);margin:14px 0}
h1{font-family:"Cormorant Garamond",Georgia,serif;color:var(--maroon);font-size:2rem;line-height:1.2;margin:8px 0}
h2{color:var(--maroon);font-size:1.2rem;margin:28px 0 8px}
.kicker{color:var(--saffron);font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:.8rem;margin:0}
.panel{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:16px;margin:14px 0}
.btn{display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border-radius:999px;background:var(--maroon);color:#fff;font-weight:700;text-decoration:none;margin:4px 8px 4px 0}
.btn.secondary{background:transparent;color:var(--maroon);border:2px solid var(--maroon)}
.badge{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:.85rem;font-weight:600;margin:2px 6px 2px 0}
.muted{color:var(--muted)}.small{font-size:.88rem}
dl{display:grid;grid-template-columns:1fr;gap:4px 16px}dt{font-weight:700;margin-top:10px}dd{margin:0}
@media(min-width:700px){dl{grid-template-columns:200px 1fr}dt{margin-top:0}}
ul.quotas{list-style:none;padding:0;margin:0;display:grid;gap:10px}ul.quotas li{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px}
ul.grid{list-style:none;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
ul.grid a{display:block;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px;text-decoration:none;min-height:44px}
footer{border-top:1px solid var(--line);margin-top:32px;padding-top:12px;font-size:.9rem;color:var(--muted)}
@media(prefers-color-scheme:dark){:root{--ivory:#1a1410;--paper:#261d18;--ink:#f5ede4;--muted:#cbb9a8;--line:#4b3b31;--maroon:#f0b4bc;--saffron:#f2b26b}.btn{color:#1a1410}}
@media print{.btn,header.site nav,footer .noprint{display:none}body{background:#fff;color:#000}.panel,ul.quotas li{border-color:#999}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}}
`

interface DocOptions {
  title: string
  description: string
  path: string
  ld: unknown
  body: ReactNode
}

function staticDocument({ title, description, path, ld, body }: DocOptions): string {
  const url = `${SITE_URL}${path}`
  const html = renderToStaticMarkup(<>{body}</>)
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${url}" />
<meta name="theme-color" content="#7a1f2b" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Darshan Slot" />
<meta property="og:locale" content="en_IN" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE_URL}/og.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="manifest" href="/manifest.webmanifest" />
<style>${STATIC_CSS.replace(/\n/g, '')}</style>
<script type="application/ld+json">${jsonLd(ld)}</script>
</head>
<body>
${html}
</body>
</html>
`
}

function SiteHeader() {
  return (
    <header className="site">
      <a className="brand" href="/">
        Darshan Slot
      </a>
      <nav aria-label="Site">
        <a href="/">Quota calendar</a> · <a href="/temples/">Temple guides</a>
      </nav>
    </header>
  )
}

function SiteFooter({ reviewedOn }: { reviewedOn: string }) {
  return (
    <footer>
      <p>
        Darshan Slot — A Shenick Jain Product · Rules last reviewed {formatReviewedOn(reviewedOn)}
      </p>
      <p>{DISCLAIMER}</p>
      <p className="noprint">
        <a href="/">Back to the quota calendar</a>
      </p>
    </footer>
  )
}

function TempleBody({ temple }: { temple: Temple }) {
  const reviewed = templeReviewedOn(temple)
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="wrap">
        <SiteHeader />
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a> › <a href="/temples/">Temple guides</a> › {temple.shortName}
        </nav>
        <main id="content">
          <p className="kicker">
            {temple.city}, {temple.state} · {temple.deity}
          </p>
          <h1>{temple.name}: darshan booking guide</h1>
          <p>{temple.summary}</p>
          <div className="panel">
            <p>
              <strong>Official booking portal:</strong>{' '}
              <a href={temple.officialUrl} rel="noopener noreferrer">
                {temple.officialDomain}
              </a>
            </p>
            <p className="muted small">{temple.officialNote}</p>
            <a className="btn" href={temple.officialUrl} rel="noopener noreferrer">
              Open official portal ↗
            </a>
            <a className="btn secondary" href={`/?temple=${encodeURIComponent(temple.id)}`}>
              Countdown, reminders &amp; crowd planner
            </a>
          </div>

          <h2>Quota releases</h2>
          <ul className="quotas">
            {temple.quotas.map((rule) => {
              const trust = quotaTrust(rule)
              return (
                <li key={rule.id}>
                  <strong>{rule.title}</strong>{' '}
                  <span className="badge">
                    <span aria-hidden="true">{trust.icon}</span> {trust.label}
                  </span>
                  <p>{rule.detail}</p>
                  <p>
                    {rule.status === 'check' ? (
                      <>No dated release we can stand behind. Check {temple.officialDomain}.</>
                    ) : (
                      <>
                        <strong>When:</strong> {describeCadence(rule)}
                      </>
                    )}
                  </p>
                  {rule.source ? <p className="muted small">Source: {rule.source}</p> : null}
                </li>
              )
            })}
          </ul>
          <p className="muted small">{trustNote()}</p>

          <h2>Booking notes</h2>
          <p>{temple.bookingNotes}</p>
          <p>
            <strong>Free darshan:</strong> {temple.freeDarshan}
          </p>

          <h2>Before you go</h2>
          <dl>
            <dt>Dress code</dt>
            <dd>{temple.dressCode}</dd>
            <dt>ID proof</dt>
            <dd>{temple.idProof}</dd>
            <dt>Phones, cameras &amp; lockers</dt>
            <dd>{temple.lockerRules}</dd>
            <dt>Darshan timings</dt>
            <dd>{temple.darshanTimings}</dd>
            <dt>Nearest railway</dt>
            <dd>{temple.nearestRail}</dd>
            <dt>Nearest airport</dt>
            <dd>{temple.nearestAirport}</dd>
            <dt>Crowds</dt>
            <dd>{temple.crowdNotes}</dd>
          </dl>

          <h2>Checklist</h2>
          <ul>
            {temple.checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h2>Busy festival periods</h2>
          <ul>
            {temple.peakFestivals.map((festival) => (
              <li key={`${festival.name}-${festival.start}`}>
                {festival.name}: {festival.start === festival.end ? festival.start : `${festival.start} to ${festival.end}`}
              </li>
            ))}
          </ul>
          <p className="muted small">
            Festival dates help you plan around crowds. They are not live crowd data. Confirm temple timings with the official
            authority.
          </p>
        </main>
        <SiteFooter reviewedOn={reviewed} />
      </div>
    </>
  )
}

function trustNote(): string {
  return '“Expected” dates follow the trust’s most recent official notices; “Reported” dates come from the press; “Confirmed” dates are published by the trust. The official portal is always the final authority.'
}

export function renderTemplePage(temple: Temple): string {
  const path = templePath(temple.id)
  const url = `${SITE_URL}${path}`
  const reviewed = templeReviewedOn(temple)
  const title = `${temple.shortName} darshan booking: quota release times, dress code & official portal | Darshan Slot`
  const description = `${temple.name}, ${temple.city}: when online darshan and seva quotas open (IST), official booking portal ${temple.officialDomain}, dress code, ID rules and checklist.`
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: title,
        description,
        inLanguage: 'en-IN',
        dateModified: reviewed,
        isPartOf: { '@type': 'WebSite', name: 'Darshan Slot', url: `${SITE_URL}/` },
        about: { '@id': `${url}#place` },
      },
      {
        '@type': 'PlaceOfWorship',
        '@id': `${url}#place`,
        name: temple.name,
        alternateName: temple.aliases,
        address: { '@type': 'PostalAddress', addressLocality: temple.city, addressRegion: temple.state, addressCountry: 'IN' },
        sameAs: [temple.officialUrl],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Darshan Slot', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Temple guides', item: `${SITE_URL}/temples/` },
          { '@type': 'ListItem', position: 3, name: temple.shortName, item: url },
        ],
      },
    ],
  }
  return staticDocument({ title, description, path, ld, body: <TempleBody temple={temple} /> })
}

export function renderTemplesIndex(): string {
  const path = '/temples/'
  const title = 'Temple darshan booking guides for 20 major Indian shrines | Darshan Slot'
  const description =
    'Official booking portals, quota release patterns in IST, dress codes and ID rules for Tirumala, Ayodhya, Kashi, Shirdi, Sabarimala and 15 more temples.'
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    url: `${SITE_URL}${path}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: TEMPLES.length,
      itemListElement: TEMPLES.map((temple, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: temple.name,
        url: `${SITE_URL}${templePath(temple.id)}`,
      })),
    },
  }
  const body = (
    <div className="wrap">
      <SiteHeader />
      <main>
        <p className="kicker">Independent guide · official portals only</p>
        <h1>Temple darshan booking guides</h1>
        <p>
          Each guide lists the official booking portal, when quotas usually open (IST), what each date rests on, and the dress code,
          ID and locker rules.
        </p>
        <TempleDirectory />
      </main>
      <SiteFooter reviewedOn={DATASET_REVIEWED_ON} />
    </div>
  )
  return staticDocument({ title, description, path, ld, body })
}

function TempleDirectory() {
  return (
    <ul className="grid temple-directory">
      {TEMPLES.map((temple) => (
        <li key={temple.id}>
          <a href={templePath(temple.id)}>
            <strong>{temple.shortName}</strong>
            <br />
            <span className="muted">
              {temple.city}, {temple.state}
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/**
 * Crawlable snapshot placed inside #root. React's createRoot replaces it on load, so users with
 * JavaScript get the full app and crawlers or no-JS readers still get real content.
 */
export function renderHomeSnapshot(buildTime: Date): string {
  const next = upcomingQuotas(TEMPLES, buildTime, 6)
  return renderToStaticMarkup(
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <p className="brand-kicker">Independent guide to official temple quotas · Free</p>
          <h1>Darshan Slot</h1>
          <p className="credit">A Shenick Jain Product</p>
        </div>
      </header>
      <main id="main">
        <section className="hero">
          <strong>Know when official darshan quotas open in IST. Zero brokers, zero login.</strong>
          <p>
            Official trust and government portals, quota release times, dress code and ID rules for {TEMPLES.length} major Indian
            shrines. The interactive countdowns, reminders and planner load with JavaScript.
          </p>
        </section>
        <section className="panel">
          <h2 className="section-title">Next expected quota openings</h2>
          <p className="muted small">As of {formatIstDateTime(buildTime)} IST. Open the app for live countdowns.</p>
          <ul>
            {next.map((quota) => (
              <li key={`${quota.templeId}-${quota.ruleId}`}>
                <strong>{quota.templeName}</strong> — {quota.title}: {quota.opensAtIstLabel} IST (for {quota.forLabel}).{' '}
                {quotaTrust({ status: 'expected', sourceKind: quota.sourceKind }).label}. Book on{' '}
                <a href={quota.officialUrl} rel="noopener noreferrer">
                  {quota.officialDomain}
                </a>
                .
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="section-title">Temple guides</h2>
          <TempleDirectory />
        </section>
      </main>
      <footer className="footer">
        <p>Rules last reviewed {formatReviewedOn(DATASET_REVIEWED_ON)}.</p>
        <p className="disclaimer">{DISCLAIMER}</p>
      </footer>
    </div>,
  )
}

export function homeJsonLd(): string {
  return jsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Darshan Slot',
        url: `${SITE_URL}/`,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'WebApplication',
        name: 'Darshan Slot',
        url: `${SITE_URL}/`,
        applicationCategory: 'TravelApplication',
        operatingSystem: 'Web',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        description:
          'Independent guide to official darshan and seva quota opening times in IST for major Indian pilgrimage shrines, with .ics reminders and links to official portals only.',
        creator: { '@type': 'Person', name: 'Shenick Jain' },
      },
      {
        '@type': 'ItemList',
        name: 'Temple darshan booking guides',
        numberOfItems: TEMPLES.length,
        itemListElement: TEMPLES.map((temple, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: temple.name,
          url: `${SITE_URL}${templePath(temple.id)}`,
        })),
      },
    ],
  })
}

export function renderSitemap(): string {
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: DATASET_REVIEWED_ON },
    { loc: `${SITE_URL}/temples/`, lastmod: DATASET_REVIEWED_ON },
    ...TEMPLES.map((temple) => ({ loc: `${SITE_URL}${templePath(temple.id)}`, lastmod: templeReviewedOn(temple) })),
  ]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`
}
