import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PilgrimagePlanner } from './components/PilgrimagePlanner'
import { ReleaseCalendar } from './components/ReleaseCalendar'
import { TrustBadge } from './components/TrustBadge'
import { trustFromSourceKind } from './lib/trust'
import { TraditionMotif, TtdTimelineBar } from './components/Icons'
import { PushReminderControl } from './components/PushReminderControl'
import { ReleaseBanner, ReleaseDayMode } from './components/ReleaseDayMode'
import { SubscribeFeed } from './components/SubscribeFeed'
import { DATA_LAST_REVIEWED_LABEL, TEMPLES, getTemple } from './data/temples'
import { CROWD_LABEL, crowdForDay, monthCrowd, upcomingBestDays } from './lib/crowd'
import { REGIONS, filterTemples } from './lib/filters'
import { downloadQuotaBundleIcs, downloadQuotaIcs, googleCalendarUrl } from './lib/ics'
import { formatCountdown, formatIstClock, formatIstMonthYear, getIstParts } from './lib/ist'
import { planForVisit, planUrl, plannableRules, readSavedPlan, visitMonthOptions, type SavedPlan } from './lib/plan'
import { isPushCoveredTemple, PUSH_UNSUPPORTED_NOTE, readSubscribedTempleIds } from './lib/push'
import { portalChecks, upcomingForTemple, upcomingQuotas } from './lib/quota'
import { quotaShareText, whatsappShareUrl, xShareUrl } from './lib/share'
import { SITE_URL, templeHistoryUrl, templeIdFromLocation, templePath, templeUrl } from './lib/site'
import { defaultTripMonthKey, planTirumalaTripMonth, tripMonthOptions } from './lib/tripPlanner'
import { RELEASE_WINDOW_AFTER_MS, currentRelease, inReleaseWindow } from './lib/morning'
import { verifyPortalInput } from './lib/verifyDomain'
import type { CrowdLevel, DayCrowd, Region, Temple, UpcomingQuota } from './types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const FLAGSHIP_PREVIEW = 4
const MOBILE_TEMPLE_PREVIEW = 8
const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000

type FilterTab = Region | 'All' | 'Saved'

function isKnownTemple(id: string): boolean {
  return Boolean(getTemple(id))
}

/** Lets any quota card open release-day mode without threading a prop through every list. */
const ReleaseModeContext = createContext<(quota: UpcomingQuota) => void>(() => undefined)

function templeFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  return templeIdFromLocation(window.location.pathname, window.location.search, isKnownTemple)
}

function syncTempleInUrl(id: string | null) {
  const next = templeHistoryUrl(id, window.location.href)
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (next !== current) window.history.replaceState(null, '', next)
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
            const { buildShareCardModel, shareCardImage } = await import('./lib/shareCard')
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
  const msLeft = quota.opensAt.getTime() - now.getTime()
  const isUrgent = msLeft > 0 && msLeft <= FORTY_EIGHT_HOURS_MS
  const trust = trustFromSourceKind(quota.sourceKind)
  const timePrefix = quota.kind === 'daily-check' ? 'Daily check' : trust.kind === 'confirmed' ? 'Opens' : trust.label
  const openReleaseMode = useContext(ReleaseModeContext)

  return (
    <article className={`quota-card panel${isUrgent ? ' urgent' : ''}`}>
      <div className="row">
        <a className="badge badge-link" href={quota.officialUrl} target="_blank" rel="noopener noreferrer">
          Official · {quota.officialDomain} ↗
        </a>
        {quota.kind === 'daily-check' ? null : <TrustBadge trust={trust} />}
        {isUrgent ? <span className="badge urgent-badge">Within 48h</span> : null}
      </div>
      <strong>
        {quota.templeName} — {quota.title}
      </strong>
      <div className="quota-meta">
        For {quota.forLabel} · {timePrefix} {quota.opensAtIstLabel} IST ·{' '}
        <span className="countdown">{formatCountdown(msLeft)}</span>
      </div>
      {quota.source ? <p className="source">{trust.explain} Source: {quota.source}</p> : null}
      <p className="muted">{quota.detail}</p>
      <div className="row">
        <a className="btn saffron" href={googleCalendarUrl(quota)} target="_blank" rel="noopener noreferrer">
          Google Calendar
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
        {inReleaseWindow(quota, now) ? (
          <button className="btn" type="button" onClick={() => openReleaseMode(quota)}>
            Release-day mode
          </button>
        ) : null}
        <a className="btn secondary" href={quota.officialUrl} target="_blank" rel="noopener noreferrer">
          Official portal
        </a>
        {reminded ? (
          <span className="muted" role="status">
            Saved .ics (1-day &amp; 15-min alarms). Verify final notice on {quota.officialDomain}.
          </span>
        ) : null}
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
      <p className="muted">Pick when you want to visit and what you want to book. You get the expected opening time — labelled Expected until TTD announces it officially — and a reminder.</p>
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
              {planForVisit(temple, plan.ruleId, month.year, month.month, now)?.status === 'released' ? ' (opened)' : ''}
            </button>
          ))}
        </div>
      </div>
      {result ? (
        <div className={`plan-result ${result.status}`} aria-live="polite">
          {result.status === 'upcoming' ? (
            <>
              <p className="plan-kicker">Expected quota opening for {result.visit.label} · awaiting official announcement</p>
              <p className="plan-date">{result.releaseLabel} IST</p>
              <p className="countdown plan-countdown">{formatCountdown(result.msUntil)}</p>
              {result.rule.source ? <p className="source">Expected date, awaiting official announcement · {result.rule.source}</p> : null}
              <div className="row">
                <a className="btn saffron" href={googleCalendarUrl(result.quota)} target="_blank" rel="noopener noreferrer">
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
                <a className="btn" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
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
  const monthLabel = formatIstMonthYear(year, month)

  const shift = (delta: number) => {
    const next = new Date(Date.UTC(year, month - 1 + delta, 1))
    setYear(next.getUTCFullYear())
    setMonth(next.getUTCMonth() + 1)
    setSelected(1)
  }

  const jumpToDay = (targetYear: number, targetMonth: number, dayNum: number) => {
    setYear(targetYear)
    setMonth(targetMonth)
    setSelected(dayNum)
  }

  // Group cells into 7-column weeks so ARIA role="grid" -> role="row" -> role="gridcell" is valid.
  const weeks = useMemo(() => {
    const cells: Array<DayCrowd | null> = [
      ...Array.from({ length: firstWeekday }, () => null),
      ...days,
    ]
    while (cells.length % 7 !== 0) cells.push(null)
    const rows: Array<Array<DayCrowd | null>> = []
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7))
    }
    return rows
  }, [days, firstWeekday])

  const legendLevels: CrowdLevel[] =
    temple.id === 'kedarnath-badrinath'
      ? ['calm', 'moderate', 'high', 'extreme', 'closed']
      : ['calm', 'moderate', 'high', 'extreme']

  return (
    <section>
      <div className="calendar-head">
        <button className="btn secondary" type="button" onClick={() => shift(-1)}>
          Previous
        </button>
        <strong>{monthLabel}</strong>
        <button className="btn secondary" type="button" onClick={() => shift(1)}>
          Next
        </button>
      </div>
      <div className="calendar" role="grid" aria-label={`Crowd calendar for ${temple.shortName}, ${monthLabel}`}>
        <div className="calendar-row" role="row">
          {WEEKDAYS.map((day) => (
            <div className="dow" role="columnheader" key={day}>
              {day}
            </div>
          ))}
        </div>
        {weeks.map((week, rowIndex) => (
          <div className="calendar-row" role="row" key={`week-${rowIndex}`}>
            {week.map((day, colIndex) => {
              if (!day) {
                return <div className="day empty" role="gridcell" aria-disabled="true" key={`empty-${rowIndex}-${colIndex}`} />
              }
              const dateNum = Number(day.date.slice(-2))
              const isSelected = selected === dateNum
              const isToday = day.date === todayIso
              const isPast = day.date < todayIso
              return (
                <div className="calendar-cell" role="gridcell" key={day.date}>
                  <button
                    type="button"
                    aria-label={`${dateNum} ${monthLabel}, ${CROWD_LABEL[day.level]}${isPast ? ', past day' : ''}`}
                    aria-pressed={isSelected}
                    aria-current={isToday ? 'date' : undefined}
                    className={`day ${day.level}${isSelected ? ' selected' : ''}${isPast ? ' past' : ''}`}
                    onClick={() => setSelected(dateNum)}
                  >
                    <span>{dateNum}</span>
                    {day.level === 'closed' ? <small className="closed-mark">Closed</small> : null}
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="legend">
        {legendLevels.map((level) => (
          <span className="swatch" key={level}>
            <span className={`dot dot-${level}`} />
            {CROWD_LABEL[level]}
          </span>
        ))}
      </div>
      <p className="note">
        {selected} {monthLabel} · {CROWD_LABEL[selectedCrowd.level]} · {selectedCrowd.reasons.join(' · ')}
      </p>
      <div className="best-days">
        <strong>
          {best.rolledOver
            ? `No calmer days left this month. Best days in ${formatIstMonthYear(best.year, best.month)} (tap to jump):`
            : 'Best days to visit this month:'}
        </strong>
        {best.days.length === 0 ? (
          <span className="muted">
            {temple.id === 'kedarnath-badrinath'
              ? 'Shrines are closed for winter (Nov–Apr). Check May–Oct for seasonal opening.'
              : 'No calm or moderate days in this planner.'}
          </span>
        ) : (
          best.days.map((day) => {
            const dayNum = Number(day.date.slice(-2))
            return (
              <button
                type="button"
                className="tag tag-btn"
                key={day.date}
                onClick={() => jumpToDay(best.year, best.month, dayNum)}
              >
                {dayNum} · {CROWD_LABEL[day.level]}
              </button>
            )
          })
        )}
      </div>
    </section>
  )
}

function TempleSheet({
  temple,
  now,
  onClose,
  subscribedPushIds,
  onSubscribedPushChange,
}: {
  temple: Temple
  now: Date
  onClose: () => void
  subscribedPushIds: string[]
  onSubscribedPushChange: (ids: string[]) => void
}) {
  const quotas = upcomingForTemple(temple, now)
  const checks = portalChecks(temple)
  const sheetRef = useRef<HTMLElement>(null)
  const onCloseRef = useRef(onClose)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  // Run ONLY when the sheet opens or switches temple — never on 1-second clock ticks.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const sheet = sheetRef.current
    sheet?.querySelector<HTMLElement>('button, a[href]')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !sheet) return
      const focusable = Array.from(
        sheet.querySelectorAll<HTMLElement>('button, a[href], input, select, [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => !el.hasAttribute('disabled'))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus()
    }
  }, [temple.id])

  const handleCopyOrShare = () => {
    const url = templeUrl(temple.id)
    if (navigator.share) {
      void navigator.share({ title: temple.name, text: `${temple.name} — official darshan planner`, url }).catch(() => undefined)
      return
    }
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url).then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2500)
      })
    }
  }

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
        <div className="title-with-motif">
          <TraditionMotif tradition={temple.tradition} />
          <h2 id="temple-title">{temple.name}</h2>
        </div>
        <div className="row">
          <span className={`badge${temple.domainUnconfirmed ? ' badge-warn' : ''}`}>
            {temple.domainUnconfirmed ? 'Site unconfirmed' : 'Official domain only'} · {temple.officialDomain}
          </span>
          {temple.flagship ? <span className="badge flagship">Flagship showcase</span> : null}
        </div>
        <p>{temple.summary}</p>
        <p className="muted">{temple.officialNote}</p>
        <div className="row">
          <a className="btn" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
            Open official portal
          </a>
          <a className="btn secondary" href={whatsappShareUrl(temple, quotas[0], now)} target="_blank" rel="noopener noreferrer">
            WhatsApp share
          </a>
          <a className="btn secondary" href={xShareUrl(temple, quotas[0])} target="_blank" rel="noopener noreferrer">
            Share on X
          </a>
          <button className="btn secondary" type="button" onClick={handleCopyOrShare}>
            {copied ? '✓ Copied!' : 'Share / copy link'}
          </button>
          <a className="btn secondary" href={templePath(temple.id)}>
            Temple guide page
          </a>
        </div>

        {isPushCoveredTemple(temple.id) ? (
          <PushReminderControl
            templeId={temple.id}
            templeName={temple.shortName}
            subscribedIds={subscribedPushIds}
            onSubscribedChange={onSubscribedPushChange}
            variant="sheet"
          />
        ) : (
          <p className="note push-note">{PUSH_UNSUPPORTED_NOTE}</p>
        )}

        <h3 className="section-title">Upcoming quotas</h3>
        {quotas.length > 0 ? (
          <div className="quota-list">
            {quotas.map((quota) => (
              <QuotaCard key={quota.ruleId} quota={quota} now={now} />
            ))}
          </div>
        ) : (
          <p className="note">Awaiting official announcement: no dated release we can confirm right now. Check {temple.officialDomain} for the current window.</p>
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

function TripMonthPlanner({ tirumala, now }: { tirumala: Temple; now: Date }) {
  const options = useMemo(() => tripMonthOptions(now, 12), [now])
  const [selectedKey, setSelectedKey] = useState(() => defaultTripMonthKey(now))
  const [bundleDone, setBundleDone] = useState(false)

  const selectedOption = options.find((opt) => opt.key === selectedKey) ?? options[2] ?? options[0]
  const plan = useMemo(
    () => planTirumalaTripMonth(tirumala, selectedOption.year, selectedOption.month, now),
    [tirumala, selectedOption.year, selectedOption.month, now],
  )

  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    plan.quotas.filter((q) => !q.passed).map((q) => q.ruleId),
  )

  const activeSelection = useMemo(() => {
    const validIds = new Set(plan.quotas.map((q) => q.ruleId))
    return checkedIds.filter((id) => validIds.has(id))
  }, [checkedIds, plan.quotas])

  const selectedQuotas = useMemo(
    () => plan.quotas.filter((q) => activeSelection.includes(q.ruleId)),
    [plan.quotas, activeSelection],
  )

  const toggleRule = (ruleId: string) => {
    setBundleDone(false)
    setCheckedIds((prev) =>
      prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId],
    )
  }

  return (
    <section className="panel tool-panel" id="trip-planner" aria-labelledby="trip-planner-title">
      <div className="tool-head">
        <div>
          <p className="brand-kicker">Reverse planner + 1-tap bundle</p>
          <h2 className="section-title compact" id="trip-planner-title">
            My Trip Month — When do I book Tirumala?
          </h2>
        </div>
        <label className="month-picker">
          <span>Target visit month</span>
          <select
            value={selectedOption.key}
            onChange={(event) => {
              const nextKey = event.target.value
              setSelectedKey(nextKey)
              setBundleDone(false)
              const nextOpt = options.find((opt) => opt.key === nextKey)
              if (nextOpt) {
                const nextPlan = planTirumalaTripMonth(tirumala, nextOpt.year, nextOpt.month, now)
                setCheckedIds(nextPlan.quotas.map((q) => q.ruleId))
              }
            }}
          >
            {options.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="trip-answer">
        To visit Tirumala in <strong>{plan.visitLabel}</strong>, your expected TTD booking window is{' '}
        <strong>{plan.bookingWindowLabel} (IST)</strong>.
      </p>

      <div className="best-days">
        <strong>Calmest weekdays in {plan.visitLabel} (planner estimate):</strong>
        {plan.calmDays.length === 0 ? (
          <span className="muted">Peak holiday month — expect heavy crowds most days.</span>
        ) : (
          plan.calmDays.map((day) => (
            <span className="tag" key={day.date}>
              {Number(day.date.slice(-2))} {plan.visitLabel.split(' ')[0]} · {CROWD_LABEL[day.level]}
            </span>
          ))
        )}
      </div>

      <div className="bundle-list" role="group" aria-label="Select Tirumala quotas for calendar bundle">
        {plan.quotas.map((quota) => {
          const checked = activeSelection.includes(quota.ruleId)
          return (
            <label key={quota.ruleId} className={`bundle-item${quota.passed ? ' passed' : ''}`}>
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleRule(quota.ruleId)}
              />
              <span>
                <strong>{quota.title}</strong>
                <small>
                  Expected {quota.opensAtIstLabel} IST{quota.passed ? ' (window passed)' : ''}
                </small>
              </span>
            </label>
          )
        })}
      </div>

      <div className="row">
        <button
          className="btn saffron"
          type="button"
          disabled={selectedQuotas.length === 0}
          onClick={() => {
            downloadQuotaBundleIcs(selectedQuotas, `ttd-${selectedOption.key}`)
            setBundleDone(true)
          }}
        >
          Download {selectedQuotas.length} TTD reminder{selectedQuotas.length === 1 ? '' : 's'} (.ics bundle)
        </button>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            setBundleDone(false)
            setCheckedIds(
              activeSelection.length === plan.quotas.length ? [] : plan.quotas.map((q) => q.ruleId),
            )
          }}
        >
          {activeSelection.length === plan.quotas.length ? 'Clear all' : 'Select all 8'}
        </button>
        {bundleDone ? (
          <span className="muted" role="status">
            Downloaded 1 multi-event .ics with 1-day &amp; 15-min alarms. Verify final dates on {tirumala.officialDomain}.
          </span>
        ) : null}
      </div>
    </section>
  )
}

function FakeSiteChecker({ onOpenTemple }: { onOpenTemple: (id: string) => void }) {
  const [input, setInput] = useState('')
  const result = useMemo(() => verifyPortalInput(input, TEMPLES), [input])

  return (
    <section className="panel tool-panel" id="verify-site" aria-labelledby="verify-site-title">
      <p className="brand-kicker">Zero-broker safety tool</p>
      <h2 className="section-title compact" id="verify-site-title">
        Fake Site Checker — Verify a booking link
      </h2>
      <p className="muted">
        Paste any temple booking link or WhatsApp forward. We compare the exact address with the trust and government sites we have checked.
      </p>
      <div className="verifier-bar">
        <input
          className="search"
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Paste a link or domain (e.g. ttdevasthanams.ap.gov.in)"
          aria-label="Paste booking URL or domain to verify"
        />
        {input ? (
          <button className="btn secondary" type="button" onClick={() => setInput('')}>
            Clear
          </button>
        ) : null}
      </div>
      <div className="row verifier-examples">
        <span className="muted">Try:</span>
        <button type="button" className="tag tag-btn" onClick={() => setInput('https://ttdevasthanams.ap.gov.in')}>
          ttdevasthanams.ap.gov.in
        </button>
        <button type="button" className="tag tag-btn" onClick={() => setInput('https://ttdevasthanams.ap.gov.in.scam.com/vip')}>
          ttdevasthanams.ap.gov.in.scam.com
        </button>
        <button type="button" className="tag tag-btn" onClick={() => setInput('tirupati-vip-darshan-booking.in')}>
          tirupati-vip-darshan-booking.in
        </button>
      </div>

      {result.status === 'verified' && result.temple ? (
        <div className="verdict verified" role="status">
          <strong>VERIFIED OFFICIAL PORTAL — {result.temple.name}</strong>
          <p>
            <code>{result.normalizedHost}</code> matches the official trust/government domain for{' '}
            <strong>{result.temple.shortName}</strong> ({result.temple.city}, {result.temple.state}).
            {result.isInsecureHttp ? ' Always switch http:// to https:// before signing in.' : ''}
          </p>
          <div className="row">
            <a className="btn" href={result.temple.officialUrl} target="_blank" rel="noopener noreferrer">
              Open safe HTTPS portal
            </a>
            <button className="btn secondary" type="button" onClick={() => onOpenTemple(result.temple!.id)}>
              Open planner
            </button>
          </div>
        </div>
      ) : null}

      {result.status === 'unconfirmed' && result.temple ? (
        <div className="verdict unverified" role="status">
          <strong>LISTED, BUT NOT CONFIRMED AS OFFICIAL</strong>
          <p>
            <code>{result.normalizedHost}</code> is the site we list for <strong>{result.temple.shortName}</strong>, but we could not
            confirm the temple committee runs it. Do not pay for darshan here.
          </p>
        </div>
      ) : null}

      {result.status === 'lookalike' && result.temple ? (
        <div className="verdict unverified" role="status">
          <strong>COPIES AN OFFICIAL ADDRESS — LIKELY FAKE</strong>
          <p>
            <code>{result.normalizedHost}</code> uses the name of {result.temple.shortName}&rsquo;s official site but is not it. Do not pay
            via UPI or WhatsApp here.
          </p>
          <div className="row">
            <a className="btn" href={result.temple.officialUrl} target="_blank" rel="noopener noreferrer">
              Open the real site ({result.temple.officialDomain}) ↗
            </a>
          </div>
        </div>
      ) : null}

      {result.status === 'unverified' ? (
        <div className="verdict caution" role="status">
          <strong>NOT IN OUR LIST — CHECK CAREFULLY</strong>
          <p>
            <code>{result.normalizedHost}</code> is not one of the temple sites we have checked. Trusts do not sell darshan through agents,
            so never pay by UPI or WhatsApp to a site you can&rsquo;t confirm.
          </p>
          {result.suggestions.length > 0 ? (
            <div className="row">
              <span className="muted">Official sites:</span>
              {result.suggestions.map((temple) => (
                <a key={temple.id} className="btn secondary" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  {temple.shortName} ({temple.officialDomain}) ↗
                </a>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {result.status === 'invalid' ? (
        <div className="verdict invalid" role="status">
          <strong>Could not read a valid domain.</strong> Paste a full link like <code>https://online.sai.org.in</code> or a domain name.
        </div>
      ) : null}
    </section>
  )
}

export default function App() {
  const now = useNow()
  // Static shell in index.html owns the header, hero and <main>; React portals the live clock and footer into it.
  const clockTarget = typeof document === 'undefined' ? null : document.getElementById('shell-clock')
  const footerTarget = typeof document === 'undefined' ? null : document.getElementById('shell-footer')
  const [isOnline, setIsOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine)
  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  const [query, setQuery] = useState('')
  const [filterTab, setFilterTab] = useState<FilterTab>('All')
  const [activeId, setActiveIdState] = useState<string | null>(templeFromUrl)
  const [showAllFlagship, setShowAllFlagship] = useState(false)
  const [showAllTemples, setShowAllTemples] = useState(false)
  const [narrowViewport, setNarrowViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches,
  )
  const [releaseKey, setReleaseKey] = useState<string | null>(null)
  const [subscribedPushIds, setSubscribedPushIds] = useState<string[]>(() => readSubscribedTempleIds())
  const [favourites, setFavourites] = useState<string[]>(() => {
    try {
      return JSON.parse(window.localStorage.getItem('darshan-favourites') ?? '[]') as string[]
    } catch {
      return []
    }
  })

  const savedTemples = useMemo(
    () => TEMPLES.filter((temple) => favourites.includes(temple.id)),
    [favourites],
  )

  const temples = useMemo(() => {
    const base = filterTab === 'Saved' ? savedTemples : TEMPLES
    const regionFilter: Region | 'All' = filterTab === 'Saved' ? 'All' : filterTab
    return filterTemples(base, query, regionFilter)
  }, [query, filterTab, savedTemples])

  const others = useMemo(
    () => upcomingQuotas(TEMPLES.filter((temple) => !temple.flagship), now, 6),
    [now],
  )
  const active = activeId ? getTemple(activeId) : undefined
  const flagship = getTemple('tirumala')
  const flagshipQuotas = useMemo(() => (flagship ? upcomingForTemple(flagship, now) : []), [flagship, now])
  const shownFlagship = showAllFlagship ? flagshipQuotas : flagshipQuotas.slice(0, FLAGSHIP_PREVIEW)
  const collapseTempleList =
    narrowViewport && filterTab === 'All' && !query.trim() && !showAllTemples && temples.length > MOBILE_TEMPLE_PREVIEW
  const visibleTemples = collapseTempleList ? temples.slice(0, MOBILE_TEMPLE_PREVIEW) : temples

  const setActiveId = useCallback((id: string | null) => {
    setActiveIdState(id)
    syncTempleInUrl(id)
  }, [])

  const closeSheet = useCallback(() => {
    setActiveId(null)
  }, [setActiveId])

  useEffect(() => {
    const onPopState = () => setActiveIdState(templeFromUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)')
    const update = () => setNarrowViewport(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (activeId) syncTempleInUrl(activeId)
  }, [activeId])

  useEffect(() => {
    try {
      window.localStorage.setItem('darshan-favourites', JSON.stringify(favourites))
    } catch {
      /* private mode */
    }
  }, [favourites])

  // Every dated opening across all temples, for the release-day banner and mode.
  // Looking from two hours back keeps an opening that has just passed, so the mode stays open through it.
  const allUpcoming = useMemo(
    () => upcomingQuotas(TEMPLES, new Date(now.getTime() - RELEASE_WINDOW_AFTER_MS), 40),
    [now],
  )
  const bannerRelease = currentRelease(allUpcoming, now)
  const releaseQuota = releaseKey
    ? allUpcoming.find((quota) => `${quota.templeId}:${quota.ruleId}` === releaseKey)
    : undefined
  const openReleaseMode = useCallback(
    (quota: UpcomingQuota) => setReleaseKey(`${quota.templeId}:${quota.ruleId}`),
    [setReleaseKey],
  )

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <ReleaseModeContext.Provider value={openReleaseMode}>
      {clockTarget ? createPortal(formatIstClock(now), clockTarget) : null}
      {!isOnline ? (
        <p className="note offline-note" role="status">
          You are offline. Showing saved information — rules last reviewed {DATA_LAST_REVIEWED_LABEL}. Confirm quota
          notices on the official portal when you are back online.
        </p>
      ) : null}

      {bannerRelease ? (
        <ReleaseBanner quota={bannerRelease} now={now} onOpen={() => openReleaseMode(bannerRelease)} />
      ) : null}

      <details className="trust-strip">
        <summary>
          <strong>Fake Site Check:</strong> Verify the domain in your address bar — trusts never sell darshan via agents.
        </summary>
        <p>
          Scam sites copy temple names, add words like “online”, “booking” or “vip”, and ask for UPI or WhatsApp payment.
          Always check the official domain shown on each card or paste any link into the <a href="#verify-site">Fake Site Checker</a> below.
        </p>
      </details>

      {flagship ? (
        <section>
          <PushReminderControl
            templeId={flagship.id}
            templeName={flagship.shortName}
            subscribedIds={subscribedPushIds}
            onSubscribedChange={setSubscribedPushIds}
            variant="hero"
          />
          <TirumalaPlanner temple={flagship} now={now} />
          <h2 className="section-title" id="quotas">Tirumala flagship quotas</h2>
          <TtdTimelineBar quotas={flagshipQuotas} now={now} />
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
          <SubscribeFeed />
        </section>
      ) : null}

      <ReleaseCalendar now={now} onOpenTemple={setActiveId} />

      {flagship ? <TripMonthPlanner tirumala={flagship} now={now} /> : null}

      <PilgrimagePlanner now={now} />

      <FakeSiteChecker onOpenTemple={setActiveId} />

      <section>
        <h2 className="section-title" id="temples">Top 20 pilgrimage temples</h2>

        {savedTemples.length > 0 ? (
          <div className="saved-strip" aria-label="Saved temples">
            <strong>★ Saved ({savedTemples.length}):</strong>
            {savedTemples.map((temple) => (
              <button
                key={temple.id}
                type="button"
                className="tag tag-btn"
                onClick={() => setActiveId(temple.id)}
              >
                {temple.shortName}
              </button>
            ))}
          </div>
        ) : null}

        <div className="toolbar">
          <input
            className="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Search temple, city or deity (e.g. Tirupati, Kashi, Balaji)"
            aria-label="Search temples"
          />
          <div className="pills" role="group" aria-label="Filter by region or saved">
            {REGIONS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filterTab === item}
                className={`pill${filterTab === item ? ' active' : ''}`}
                onClick={() => setFilterTab(item)}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={filterTab === 'Saved'}
              className={`pill${filterTab === 'Saved' ? ' active' : ''}`}
              onClick={() => setFilterTab('Saved')}
            >
              ★ Saved ({savedTemples.length})
            </button>
          </div>
        </div>

        {query || filterTab !== 'All' || collapseTempleList ? (
          <p className="muted" role="status">
            {visibleTemples.length} of {TEMPLES.length} temples shown
          </p>
        ) : null}
        <div className="temple-grid">
          {visibleTemples.map((temple) => {
            const isSaved = favourites.includes(temple.id)
            return (
              <article className="card" key={temple.id}>
                <div className="row">
                  <span className={`badge${temple.domainUnconfirmed ? ' badge-warn' : ''}`}>
                    {temple.domainUnconfirmed ? 'Site unconfirmed' : 'Official'} · {temple.officialDomain}
                  </span>
                  {temple.flagship ? <span className="badge flagship">Flagship</span> : null}
                </div>
                <div className="title-with-motif">
                  <TraditionMotif tradition={temple.tradition} />
                  <h3>{temple.shortName}</h3>
                </div>
                <p className="muted">
                  {temple.city}, {temple.state} · {temple.deity}
                </p>
                <p>{temple.summary}</p>
                <div className="row">
                  <button className="btn" type="button" onClick={() => setActiveId(temple.id)}>
                    Open planner
                  </button>
                  <a className="btn secondary" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                    Official site
                  </a>
                  <a className="btn secondary" href={templePath(temple.id)}>
                    Guide
                  </a>
                  <button
                    className="btn secondary"
                    type="button"
                    aria-pressed={isSaved}
                    onClick={() => toggleFavourite(temple.id)}
                  >
                    {isSaved ? '★ Saved' : '☆ Save'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
        {collapseTempleList ? (
          <button className="btn secondary more" type="button" onClick={() => setShowAllTemples(true)}>
            Show all 20 temples
          </button>
        ) : null}
        {temples.length === 0 ? (
          <div className="note empty">
            <p>
              {filterTab === 'Saved' && savedTemples.length === 0
                ? 'You have not saved any temples yet. Tap ☆ Save on any temple card to pin it here.'
                : 'No temples match that search or filter.'}
            </p>
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                setQuery('')
                setFilterTab('All')
                setShowAllTemples(true)
              }}
            >
              Show all 20 temples
            </button>
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="section-title" id="others">Other temples: next expected openings</h2>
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

      {footerTarget
        ? createPortal(
            <footer className="footer">
        <p>Darshan Slot — A Shenick Jain Product · Rules last reviewed {DATA_LAST_REVIEWED_LABEL}</p>
        <p>
          <a href="#plan">My Tirumala plan</a> · <a href="#quotas">Tirumala quotas</a> ·{' '}
          <a href="#calendar">Release calendar</a> · <a href="#trip-planner">Trip planner</a> ·{' '}
          <a href="#pilgrimage">Pilgrimage planner</a> · <a href="#verify-site">Verify link</a> ·{' '}
          <a href="#temples">Temples</a> ·{' '}
          <a href="https://darshanslot.vercel.app/">darshanslot.vercel.app</a>
        </p>
        <p>
          Independent curated public information for devotees — not a government or temple-trust platform, and not
          authorised by any temple authority. Dates marked “Expected” follow recent official notices or reports and
          await each trust’s official announcement; the linked official portal is the final authority. Crowd colours
          are planning guidance, not a live occupancy feed. <a href="/temples/">All temple guide pages</a>
        </p>
      </footer>,
            footerTarget,
          )
        : null}

      {releaseQuota ? <ReleaseDayMode quota={releaseQuota} now={now} onClose={() => setReleaseKey(null)} /> : null}

      {active ? (
        <TempleSheet
          temple={active}
          now={now}
          onClose={closeSheet}
          subscribedPushIds={subscribedPushIds}
          onSubscribedPushChange={setSubscribedPushIds}
        />
      ) : null}
    </ReleaseModeContext.Provider>
  )
}
