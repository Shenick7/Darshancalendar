import { useEffect, useMemo, useRef, useState } from 'react'
import { TEMPLES, getTemple } from './data/temples'
import { CROWD_LABEL, crowdForDay, monthCrowd, upcomingBestDays } from './lib/crowd'
import { REGIONS, filterTemples } from './lib/filters'
import { downloadQuotaIcs, googleCalendarUrl } from './lib/ics'
import { formatCountdown, formatIstClock, formatIstMonthYear, getIstParts } from './lib/ist'
import { planForVisit, planUrl, plannableRules, readSavedPlan, visitMonthOptions, type SavedPlan } from './lib/plan'
import { portalChecks, upcomingForTemple, upcomingQuotas } from './lib/quota'
import { quotaShareText, whatsappShareUrl, xShareUrl } from './lib/share'
import { buildShareCardModel, shareCardImage } from './lib/shareCard'
import { SITE_URL } from './lib/site'
import type { Region, Temple, UpcomingQuota } from './types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const FLAGSHIP_PREVIEW = 4

function templeFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const id = new URLSearchParams(window.location.search).get('temple')
  return id && getTemple(id) ? id : null
}

function syncTempleInUrl(id: string | null) {
  const url = new URL(window.location.href)
  if (id) url.searchParams.set('temple', id)
  else url.searchParams.delete('temple')
  window.history.replaceState(null, '', url)
}

function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

function ShareImageButton({ quota }: { quota: UpcomingQuota }) {
  const [state, setState] = useState<'idle' | 'busy' | 'downloaded' | 'error'>('idle')
  return (
    <>
      <button
        className="btn secondary"
        type="button"
        disabled={state === 'busy'}
        onClick={async () => {
          setState('busy')
          try {
            const outcome = await shareCardImage(buildShareCardModel(quota, new Date()), quotaShareText(quota))
            setState(outcome === 'downloaded' ? 'downloaded' : 'idle')
          } catch {
            setState('error')
          }
        }}
      >
        {state === 'busy' ? 'Making image…' : 'Share image'}
      </button>
      {state === 'downloaded' ? <span className="muted">Image saved. Attach it in WhatsApp or X.</span> : null}
      {state === 'error' ? <span className="muted">This browser could not make the image.</span> : null}
    </>
  )
}

function QuotaCard({ quota, now }: { quota: UpcomingQuota; now: Date }) {
  const [reminded, setReminded] = useState(false)
  return (
    <article className="quota-card panel">
      <div className="row">
        <span className="badge">Official site · {quota.officialDomain}</span>
      </div>
      <strong>
        {quota.templeName} — {quota.title}
      </strong>
      <div className="quota-meta">
        For {quota.forLabel} · Opens {quota.opensAtIstLabel} IST ·{' '}
        <span className="countdown">{formatCountdown(quota.opensAt.getTime() - now.getTime())}</span>
      </div>
      {quota.source ? <p className="source">Expected date · {quota.source}</p> : null}
      <p className="muted">{quota.detail}</p>
      <div className="row">
        <a className="btn saffron" href={googleCalendarUrl(quota)} target="_blank" rel="noreferrer">
          Add to Google Calendar
        </a>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            downloadQuotaIcs(quota)
            setReminded(true)
          }}
        >
          Download .ics
        </button>
        <ShareImageButton quota={quota} />
        <a className="btn secondary" href={quota.officialUrl} target="_blank" rel="noreferrer">
          Official portal
        </a>
        {reminded ? <span className="muted">Reminder file downloaded. Alarms: 1 day and 15 minutes before. Verify the final notice on the official portal.</span> : null}
      </div>
    </article>
  )
}

const PLAN_STORAGE_KEY = 'darshan-plan'
const DEFAULT_PLAN_RULE = 'ttd-sed'

function initialPlan(temple: Temple, now: Date): SavedPlan {
  const months = visitMonthOptions(now, 7)
  const earliest = months[0].key
  const params = new URLSearchParams(window.location.search)
  const fromUrl = readSavedPlan(temple, { ruleId: params.get('plan') ?? undefined, visit: params.get('visit') ?? undefined }, earliest)
  if (fromUrl) return fromUrl
  try {
    const stored = readSavedPlan(temple, JSON.parse(window.localStorage.getItem(PLAN_STORAGE_KEY) ?? 'null') as SavedPlan | null, earliest)
    if (stored) return stored
  } catch {
    /* ignore bad storage */
  }
  const firstOpen = months.find((month) => planForVisit(temple, DEFAULT_PLAN_RULE, month.year, month.month, now)?.status === 'upcoming')
  return { ruleId: DEFAULT_PLAN_RULE, visit: (firstOpen ?? months[months.length - 1]).key }
}

function TirumalaPlanner({ temple, now }: { temple: Temple; now: Date }) {
  const [plan, setPlan] = useState<SavedPlan>(() => initialPlan(temple, now))
  const [copied, setCopied] = useState(false)
  const [reminded, setReminded] = useState(false)
  const rules = plannableRules(temple)
  const months = visitMonthOptions(now, 7)
  const [visitYear, visitMonth] = plan.visit.split('-').map(Number)
  const result = planForVisit(temple, plan.ruleId, visitYear, visitMonth, now)

  const sectionRef = useRef<HTMLElement>(null)
  const pillsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try { window.localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan)) } catch { /* private mode */ }
  }, [plan])

  // On phones the month pills scroll sideways: keep the chosen month in view.
  useEffect(() => {
    const pills = pillsRef.current
    const active = pills?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (pills && active) pills.scrollLeft = active.offsetLeft - (pills.clientWidth - active.offsetWidth) / 2
  }, [plan.visit])

  // A shared plan link ends in #plan: open on the plan once it has rendered.
  useEffect(() => {
    if (window.location.hash === '#plan') sectionRef.current?.scrollIntoView({ block: 'start' })
  }, [])

  const update = (next: Partial<SavedPlan>) => {
    setPlan((prev) => ({ ...prev, ...next }))
    setCopied(false)
    setReminded(false)
  }

  return (
    <section className="planner panel" id="plan" aria-labelledby="plan-title" ref={sectionRef}>
      <h2 className="section-title" id="plan-title">My Tirumala plan</h2>
      <p className="muted">Pick when you want to visit and what you want to book. You get the exact opening time and a reminder.</p>
      <label className="field">
        <span>What do you want to book?</span>
        <select value={plan.ruleId} onChange={(event) => update({ ruleId: event.target.value })}>
          {rules.map((rule) => (
            <option key={rule.id} value={rule.id}>
              {rule.title}
            </option>
          ))}
        </select>
      </label>
      <div className="field">
        <span id="visit-label">When do you want to visit?</span>
        <div className="pills" role="group" aria-labelledby="visit-label" ref={pillsRef}>
          {months.map((month) => (
            <button
              key={month.key}
              type="button"
              aria-pressed={plan.visit === month.key}
              className={`pill${plan.visit === month.key ? ' active' : ''}`}
              onClick={() => update({ visit: month.key })}
            >
              {month.label}
            </button>
          ))}
        </div>
      </div>
      {result ? (
        <div className={`plan-result ${result.status}`} aria-live="polite">
          {result.status === 'upcoming' ? (
            <>
              <p className="plan-kicker">Quota for {result.visit.label} opens</p>
              <p className="plan-date">{result.releaseLabel} IST</p>
              <p className="countdown plan-countdown">{formatCountdown(result.msUntil)}</p>
              {result.rule.source ? <p className="source">Expected date · {result.rule.source}</p> : null}
              <div className="row">
                <a className="btn saffron" href={googleCalendarUrl(result.quota)} target="_blank" rel="noreferrer">
                  Add to Google Calendar
                </a>
                <button className="btn secondary" type="button" onClick={() => { downloadQuotaIcs(result.quota); setReminded(true) }}>
                  Download .ics
                </button>
                <ShareImageButton quota={result.quota} />
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => {
                    const url = planUrl(SITE_URL, plan)
                    if (navigator.share) void navigator.share({ title: 'My Tirumala plan', text: quotaShareText(result.quota), url }).catch(() => undefined)
                    else void navigator.clipboard?.writeText(url).then(() => setCopied(true))
                  }}
                >
                  {copied ? 'Link copied' : 'Share plan link'}
                </button>
              </div>
              {reminded ? <p className="muted">Reminder file downloaded. Alarms: 1 day and 15 minutes before.</p> : null}
            </>
          ) : (
            <>
              <p className="plan-kicker">Already opened</p>
              <p className="plan-date">The quota for {result.visit.label} has opened</p>
              <p className="muted">Check what is left on {temple.officialDomain}, or pick a later month to get the next opening.</p>
              <div className="row">
                <a className="btn" href={temple.officialUrl} target="_blank" rel="noreferrer">
                  Open official portal
                </a>
              </div>
            </>
          )}
        </div>
      ) : null}
    </section>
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
  const best = useMemo(() => upcomingBestDays(temple, year, month, fromDate), [temple, year, month, fromDate])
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
        <strong>
          {best.rolledOver
            ? `No calmer days left this month. Best days in ${formatIstMonthYear(best.year, best.month)}:`
            : 'Best days to visit this month:'}
        </strong>
        {best.days.length === 0 ? (
          <span className="muted">No calm or moderate days in this planner.</span>
        ) : (
          best.days.map((day) => (
            <span className="tag" key={day.date}>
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
  const checks = portalChecks(temple)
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
        <div className="sheet-top">
          <button className="btn secondary" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="brand-kicker">
          {temple.city}, {temple.state}
        </p>
        <h2 id="temple-title">{temple.name}</h2>
        <div className="row">
          <span className="badge">Official domain only · {temple.officialDomain}</span>
          {temple.flagship ? <span className="badge flagship">Flagship showcase</span> : null}
        </div>
        <p>{temple.summary}</p>
        <p className="muted">{temple.officialNote}</p>
        <div className="row">
          <a className="btn" href={temple.officialUrl} target="_blank" rel="noreferrer">
            Open official portal
          </a>
          <a className="btn secondary" href={whatsappShareUrl(temple, quotas[0], now)} target="_blank" rel="noreferrer">
            WhatsApp share
          </a>
          <a className="btn secondary" href={xShareUrl(temple, quotas[0])} target="_blank" rel="noreferrer">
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
        {quotas.length > 0 ? (
          <div className="quota-list">
            {quotas.map((quota) => (
              <QuotaCard key={quota.ruleId} quota={quota} now={now} />
            ))}
          </div>
        ) : (
          <p className="note">No dated release we can confirm right now. Check {temple.officialDomain} for the current window.</p>
        )}
        {checks.length > 0 ? (
          <div className="check-list">
            <h4>Check on the official site</h4>
            <ul>
              {checks.map((rule) => (
                <li key={rule.id}>
                  <strong>{rule.title}.</strong> {rule.detail}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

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
  const [activeId, setActiveIdState] = useState<string | null>(templeFromUrl)
  const [showAllFlagship, setShowAllFlagship] = useState(false)
  const [favourites, setFavourites] = useState<string[]>(() => {
    try { return JSON.parse(window.localStorage.getItem('darshan-favourites') ?? '[]') as string[] } catch { return [] }
  })
  const temples = useMemo(() => filterTemples(TEMPLES, query, region), [query, region])
  const others = useMemo(
    () => upcomingQuotas(TEMPLES.filter((temple) => !temple.flagship), now, 6),
    [now],
  )
  const active = activeId ? getTemple(activeId) : undefined
  const flagship = getTemple('tirumala')
  const flagshipQuotas = flagship ? upcomingForTemple(flagship, now) : []
  const shownFlagship = showAllFlagship ? flagshipQuotas : flagshipQuotas.slice(0, FLAGSHIP_PREVIEW)

  const setActiveId = (id: string | null) => {
    setActiveIdState(id)
    syncTempleInUrl(id)
  }

  useEffect(() => {
    try { window.localStorage.setItem('darshan-favourites', JSON.stringify(favourites)) } catch { /* private mode */ }
  }, [favourites])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIdState(null)
        syncTempleInUrl(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <p className="brand-kicker">Official quota calendar</p>
          <h1>DarshanCalendar India</h1>
          <p className="credit">A Shenick Jain Product</p>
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
        <a href="#plan">My Tirumala plan</a>
        <a href="#temples">Find a temple</a>
        <a href="#quotas">Tirumala quotas</a>
        <a href="#others">Other openings</a>
      </nav>
      <p className="muted">Rules last reviewed 25 Dec 2026. Expected dates are confirmed by each trust monthly — the official portal is final.</p>

      <aside className="banner">
        <strong>Fake Site Check.</strong> Type the official domain yourself. Scam sites copy temple names, add words like
        “online”, “booking” or “vip”, and ask for UPI or WhatsApp payment. Trusts do not sell confirmed darshan through
        agents. If the address bar is not the verified domain on the card, leave the page.
      </aside>

      {flagship ? (
        <section>
          <TirumalaPlanner temple={flagship} now={now} />
          <h2 className="section-title" id="quotas">Tirumala flagship quotas</h2>
          <div className="quota-list">
            {shownFlagship.map((quota) => (
              <QuotaCard key={quota.ruleId} quota={quota} now={now} />
            ))}
          </div>
          {flagshipQuotas.length > FLAGSHIP_PREVIEW ? (
            <button className="btn secondary more" type="button" onClick={() => setShowAllFlagship((value) => !value)}>
              {showAllFlagship ? 'Show fewer' : `Show all ${flagshipQuotas.length} Tirumala quotas`}
            </button>
          ) : null}
          <p className="note">
            Dates marked “Expected” follow TTD’s last two notices. TTD confirms each month’s dates about a week
            ahead on {flagship.officialDomain}.
          </p>
        </section>
      ) : null}

      <section>
        <h2 className="section-title" id="temples">Top 20 pilgrimage temples</h2>
        <div className="toolbar">
          <input
            className="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Search temple, city or deity (e.g. Tirupati, Kashi)"
            aria-label="Search temples"
          />
          <div className="pills" role="group" aria-label="Filter by region">
            {REGIONS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={region === item}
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
                <span className="badge">Official site · {temple.officialDomain}</span>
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
          <div className="note empty">
            <p>No temples match that search or region.</p>
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                setQuery('')
                setRegion('All')
              }}
            >
              Clear search
            </button>
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="section-title" id="others">Other temples: next openings</h2>
        {others.length > 0 ? (
          <div className="quota-list">
            {others.map((quota) => (
              <QuotaCard key={`${quota.templeId}-${quota.ruleId}`} quota={quota} now={now} />
            ))}
          </div>
        ) : (
          <p className="note">No other dated releases we can confirm right now. Open a temple’s planner for how to book.</p>
        )}
      </section>

      <footer className="footer">
        <p>DarshanCalendar India — A Shenick Jain Product</p>
        <p>
          <a href="#temples">Temples</a> · <a href="#quotas">Tirumala quotas</a> · <a href="#others">Other openings</a> ·{' '}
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
