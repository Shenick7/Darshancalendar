import { useEffect, useMemo, useRef, useState } from 'react'
import { TEMPLES, getTemple } from './data/temples'
import { bestDaysThisMonth, CROWD_LABEL, crowdForDay, monthCrowd } from './lib/crowd'
import { REGIONS, filterTemples } from './lib/filters'
import { downloadQuotaIcs } from './lib/ics'
import { formatCountdown, formatIstClock, formatIstMonthYear, getIstParts } from './lib/ist'
import { upcomingForTemple, upcomingQuotas } from './lib/quota'
import { whatsappShareUrl, xShareUrl } from './lib/share'
import type { Region, Temple, UpcomingQuota } from './types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

function QuotaCard({ quota, now }: { quota: UpcomingQuota; now: Date }) {
  const [reminded, setReminded] = useState(false)
  return (
    <article className="quota-card panel">
      <div className="row">
        <span className="badge">Verified · {quota.officialDomain}</span>
      </div>
      <strong>
        {quota.templeName} — {quota.title}
      </strong>
      <div className="quota-meta">
        {quota.kind === 'daily-check' ? (
          <>Daily official-site check · For {quota.forLabel} · Check {quota.opensAtIstLabel} IST · {formatCountdown(quota.opensAt.getTime() - now.getTime())}</>
        ) : (
          <>Expected opening — trust confirms monthly · For {quota.forLabel} · Expected {quota.opensAtIstLabel} IST · {formatCountdown(quota.opensAt.getTime() - now.getTime())}</>
        )}
      </div>
      <p className="muted">{quota.detail}</p>
      <div className="row">
        <button
          className="btn saffron"
          type="button"
          onClick={() => {
            downloadQuotaIcs(quota)
            setReminded(true)
          }}
        >
          Remind Me (.ics)
        </button>
        <a className="btn secondary" href={quota.officialUrl} target="_blank" rel="noreferrer">
          Official portal
        </a>
        {reminded ? <span className="muted">Reminder file downloaded. Alarms: 1 day and 15 minutes before. Verify the final notice on the official portal.</span> : null}
      </div>
    </article>
  )
}

function CrowdCalendar({ temple }: { temple: Temple }) {
  const today = getIstParts()
  const [year, setYear] = useState(today.year)
  const [month, setMonth] = useState(today.month)
  const [selected, setSelected] = useState(today.day)
  const days = useMemo(() => monthCrowd(temple, year, month), [temple, year, month])
  const todayIso = `${today.year}-${String(today.month).padStart(2, '0')}-${String(today.day).padStart(2, '0')}`
  const fromDate = year === today.year && month === today.month ? todayIso : undefined
  const best = useMemo(() => bestDaysThisMonth(temple, year, month, fromDate), [temple, year, month, fromDate])
  const selectedCrowd = crowdForDay(temple, year, month, selected)
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()

  const shift = (delta: number) => {
    const next = new Date(Date.UTC(year, month - 1 + delta, 1))
    setYear(next.getUTCFullYear())
    setMonth(next.getUTCMonth() + 1)
    setSelected(1)
  }

  return (
    <section>
      <div className="calendar-head">
        <button className="btn secondary" type="button" onClick={() => shift(-1)}>
          Previous
        </button>
        <strong>{formatIstMonthYear(year, month)}</strong>
        <button className="btn secondary" type="button" onClick={() => shift(1)}>
          Next
        </button>
      </div>
      <div className="calendar" role="grid" aria-label="Crowd calendar">
        {WEEKDAYS.map((day) => (
          <div className="dow" key={day}>
            {day}
          </div>
        ))}
        {Array.from({ length: firstWeekday }, (_, index) => (
          <div className="day empty" key={`empty-${index}`} />
        ))}
        {days.map((day) => {
          const dateNum = Number(day.date.slice(-2))
          return (
            <button
              key={day.date}
              type="button"
              className={`day ${day.level}${selected === dateNum ? ' selected' : ''}${day.date < todayIso ? ' past' : ''}`}
              onClick={() => setSelected(dateNum)}
            >
              {dateNum}
            </button>
          )
        })}
      </div>
      <div className="legend">
        {(['calm', 'moderate', 'high', 'extreme'] as const).map((level) => (
          <span className="swatch" key={level}>
            <span className="dot" style={{ background: `var(--${level})` }} />
            {CROWD_LABEL[level]}
          </span>
        ))}
      </div>
      <p className="note">
        {selected} {formatIstMonthYear(year, month)} · {CROWD_LABEL[selectedCrowd.level]} · {selectedCrowd.reasons.join(' · ')}
      </p>
      <div className="best-days">
        <strong>Best days to visit this month:</strong>
        {best.length === 0 ? (
          <span className="muted">No calm or moderate days in this month’s planner.</span>
        ) : (
          best.map((day) => (
            <span className="pill" key={day.date}>
              {Number(day.date.slice(-2))} · {CROWD_LABEL[day.level]}
            </span>
          ))
        )}
      </div>
    </section>
  )
}

function TempleSheet({ temple, now, onClose }: { temple: Temple; now: Date; onClose: () => void }) {
  const quotas = upcomingForTemple(temple, now)
  const sheetRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const sheet = sheetRef.current
    sheet?.querySelector<HTMLElement>('button, a[href]')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !sheet) return
      const focusable = Array.from(sheet.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex]:not([tabindex="-1"])')).filter((el) => !el.hasAttribute('disabled'))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus()
    }
  }, [onClose])
  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <aside
        ref={sheetRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="temple-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="btn secondary" type="button" onClick={onClose}>
          Close
        </button>
        <p className="brand-kicker">
          {temple.city}, {temple.state}
        </p>
        <h2 id="temple-title">{temple.name}</h2>
        <div className="row">
          <span className="badge">Verified Official Domain Only · {temple.officialDomain}</span>
          {temple.flagship ? <span className="badge flagship">Flagship showcase</span> : null}
        </div>
        <p>{temple.summary}</p>
        <p className="muted">{temple.officialNote}</p>
        <div className="row">
          <a className="btn" href={temple.officialUrl} target="_blank" rel="noreferrer">
            Open official portal
          </a>
          <a className="btn secondary" href={whatsappShareUrl(temple)} target="_blank" rel="noreferrer">
            WhatsApp share
          </a>
          <a className="btn secondary" href={xShareUrl(temple)} target="_blank" rel="noreferrer">
            Share on X
          </a>
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              const url = `${window.location.origin}/?temple=${temple.id}`
              if (navigator.share) void navigator.share({ title: temple.name, text: `${temple.name} — official darshan planner`, url }).catch(() => undefined)
              else void navigator.clipboard?.writeText(url)
            }}
          >
            Share / copy link
          </button>
        </div>

        <h3 className="section-title">Upcoming quotas</h3>
        <div className="quota-list">
          {quotas.map((quota) => (
            <QuotaCard key={quota.ruleId} quota={quota} now={now} />
          ))}
        </div>

        <h3 className="section-title">Crowd and best-day planner</h3>
        <p className="muted">Planner estimate, not official live crowd data. Colours are labelled in the legend below.</p>
        <CrowdCalendar temple={temple} />

        <h3 className="section-title">Devotee checklist</h3>
        <div className="check-grid">
          <div className="check">
            <h4>Dress code</h4>
            <p>{temple.dressCode}</p>
          </div>
          <div className="check">
            <h4>ID proof</h4>
            <p>{temple.idProof}</p>
          </div>
          <div className="check">
            <h4>Mobile / camera / locker</h4>
            <p>{temple.lockerRules}</p>
          </div>
          <div className="check">
            <h4>Darshan timings</h4>
            <p>{temple.darshanTimings}</p>
          </div>
          <div className="check">
            <h4>Nearest train</h4>
            <p>{temple.nearestRail}</p>
          </div>
          <div className="check">
            <h4>Nearest airport</h4>
            <p>{temple.nearestAirport}</p>
          </div>
        </div>
        <div className="check">
          <h4>Free darshan and booking notes</h4>
          <p>{temple.freeDarshan}</p>
          <p>{temple.bookingNotes}</p>
        </div>
        <ul>
          {temple.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="note">
          Temple trusts occasionally shift quota dates around major festivals. Always verify the final release notice on {temple.officialDomain}.
        </p>
      </aside>
    </div>
  )
}

export default function App() {
  const now = useNow()
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState<Region | 'All'>('All')
  const [activeId, setActiveId] = useState<string | null>(() => new URLSearchParams(window.location.search).get('temple'))
  const [favourites, setFavourites] = useState<string[]>(() => {
    try { return JSON.parse(window.localStorage.getItem('darshan-favourites') ?? '[]') as string[] } catch { return [] }
  })
  const temples = useMemo(() => filterTemples(TEMPLES, query, region), [query, region])
  const allUpcoming = useMemo(() => upcomingQuotas(TEMPLES, now, 40), [now])
  const quotas = allUpcoming.filter((q) => q.kind === 'expected-quota').slice(0, 10)
  const dailyChecks = allUpcoming.filter((q) => q.kind === 'daily-check').slice(0, 6)
  const active = activeId ? getTemple(activeId) : undefined
  const flagship = getTemple('tirumala')

  useEffect(() => {
    const url = new URL(window.location.href)
    if (activeId) url.searchParams.set('temple', activeId)
    else url.searchParams.delete('temple')
    window.history.replaceState(null, '', url)
  }, [activeId])

  useEffect(() => {
    try { window.localStorage.setItem('darshan-favourites', JSON.stringify(favourites)) } catch { /* private mode */ }
  }, [favourites])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <p className="brand-kicker">Official quota calendar</p>
          <h1>DarshanCalendar India</h1>
          <p className="credit">DarshanCalendar India — A Shenick Jain Product</p>
        </div>
        <div className="clock" aria-live="polite">
          <strong>Live IST</strong>
          <span>{formatIstClock(now)}</span>
        </div>
      </header>

      <section className="hero">
        <strong>Know when official darshan quotas open. Book only on verified trust and government portals.</strong>
        <p>
          A free, ₹0 planner for Indian families: IST countdowns, crowd days, dress code, ID rules, and one-tap reminders.
          No login, no ads, no broker links.
        </p>
      </section>

      <nav className="quick-nav" aria-label="Sections">
        <a href="#temples">Find a temple</a>
        <a href="#quotas">Expected quota openings</a>
        <a href="#checks">Daily checks</a>
      </nav>
      <p className="muted">Rules last reviewed 25 Dec 2026. Expected dates are confirmed by each trust monthly — the official portal is final.</p>

      <aside className="banner">
        <strong>Fake Site Check.</strong> Type the official domain yourself. Scam sites copy temple names, add words like
        “online”, “booking” or “vip”, and ask for UPI or WhatsApp payment. Trusts do not sell confirmed darshan through
        agents. If the address bar is not the verified domain on the card, leave the page.
      </aside>

      {flagship ? (
        <section>
          <h2 className="section-title">Tirumala flagship quotas</h2>
          <div className="quota-list">
            {upcomingForTemple(flagship, now).map((quota) => (
              <QuotaCard key={quota.ruleId} quota={quota} now={now} />
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="section-title" id="quotas">Expected quota openings</h2>
        <p className="muted">Expected dates based on recent official notices. Each trust confirms the exact date monthly.</p>
        <div className="quota-list">
          {quotas.map((quota) => (
            <QuotaCard key={`${quota.templeId}-${quota.ruleId}`} quota={quota} now={now} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title" id="checks">Daily official-site checks</h2>
        <p className="muted">Reminders to check the official portal. These are not confirmed quota openings.</p>
        <div className="quota-list">
          {dailyChecks.map((quota) => (
            <QuotaCard key={`check-${quota.templeId}-${quota.ruleId}`} quota={quota} now={now} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title" id="temples">Top 20 pilgrimage temples</h2>
        <div className="toolbar">
          <input
            className="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search temple, city, state or official domain"
            aria-label="Search temples"
          />
          <div className="pills" role="tablist" aria-label="Filter by region">
            {REGIONS.map((item) => (
              <button
                key={item}
                type="button"
                className={`pill${region === item ? ' active' : ''}`}
                onClick={() => setRegion(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="temple-grid">
          {temples.map((temple) => (
            <article className="card" key={temple.id}>
              <div className="row">
                <span className="badge">Verified · {temple.officialDomain}</span>
                {temple.flagship ? <span className="badge flagship">Flagship</span> : null}
              </div>
              <h3>{temple.shortName}</h3>
              <p className="muted">
                {temple.city}, {temple.state} · {temple.deity}
              </p>
              <p>{temple.summary}</p>
              <div className="row">
                <button className="btn" type="button" onClick={() => setActiveId(temple.id)}>
                  Open planner
                </button>
                <a className="btn secondary" href={temple.officialUrl} target="_blank" rel="noreferrer">
                  Official site
                </a>
                <button
                  className="btn secondary"
                  type="button"
                  aria-pressed={favourites.includes(temple.id)}
                  onClick={() => setFavourites((prev) => prev.includes(temple.id) ? prev.filter((id) => id !== temple.id) : [...prev, temple.id])}
                >
                  {favourites.includes(temple.id) ? '★ Saved' : '☆ Save'}
                </button>
              </div>
            </article>
          ))}
        </div>
        {temples.length === 0 ? (
          <p className="note">
            No temples match that search or region.{' '}
            <button className="btn secondary" type="button" onClick={() => { setQuery(''); setRegion('All') }}>Reset search</button>
          </p>
        ) : null}
      </section>

      <footer className="footer">
        <p>DarshanCalendar India — A Shenick Jain Product</p>
        <p>
          <a href="#temples">Temples</a> · <a href="#quotas">Expected quotas</a> · <a href="#checks">Daily checks</a> ·{' '}
          <a href="https://darshancalendar.vercel.app/">darshancalendar.vercel.app</a>
        </p>
        <p>
          Curated public information for devotees. Quota dates can change; the linked official portal is the final
          authority. Crowd colours are planning guidance, not a live occupancy feed.
        </p>
      </footer>

      {active ? <TempleSheet temple={active} now={now} onClose={() => setActiveId(null)} /> : null}
    </div>
  )
}
