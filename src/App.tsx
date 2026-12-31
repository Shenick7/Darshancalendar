import { Suspense, createContext, lazy, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PilgrimagePlanner } from './components/PilgrimagePlanner'
import { ReleaseCalendar } from './components/ReleaseCalendar'
import { FestivalCalendar, TempleFestivals } from './components/Festivals'
import { BookingRehearsal } from './components/BookingRehearsal'
import { BottomNav } from './components/BottomNav'
import { TrustBadge } from './components/TrustBadge'
import { TempleSketch } from './components/TempleSketch'
import { YatraCardMaker } from './components/YatraCardMaker'
import { FamilyChecklist } from './components/FamilyChecklist'
import { DarshanJournal } from './components/DarshanJournal'
import { SacredCollections } from './components/SacredCollections'
import { SourceLink } from './components/SourceLink'
import { FirstVisit } from './components/FirstVisit'
import { BeforeYouGo, DressCodeCard, HomeFinder, NextOpenings, TodayAtGlance, WhatToWear } from './components/Devotee'
import { dressRuleFor } from './data/devotee'
import { trustFromSourceKind } from './lib/trust'
import { TraditionMotif, TtdTimelineBar } from './components/Icons'
import { PushReminderControl } from './components/PushReminderControl'
import { ReleaseBanner, ReleaseDayMode } from './components/ReleaseDayMode'
import { SubscribeFeed } from './components/SubscribeFeed'
import { DATA_LAST_REVIEWED_LABEL, TEMPLES, getTemple } from './data/temples'
import { crowdForDay, monthCrowd, upcomingBestDays } from './lib/crowd'
import { REGIONS, filterTemples } from './lib/filters'
import { downloadQuotaBundleIcs, downloadQuotaIcs, googleCalendarUrl } from './lib/ics'
import {
  formatCountdown,
  formatIstClock,
  formatIstDateTime,
  formatIstMonthYear,
  getIstParts,
} from './lib/ist'
import {
  LANG_STORAGE_KEY,
  LOCALES,
  intlTag,
  loadLocale,
  localizeForLabel,
  localizeSource,
  makeTranslator,
  quotaDetail,
  quotaTitle,
  resolveLocale,
  templeName,
  templeProse,
  templeChecklist,
  localizeReasons,
  trustExplain,
  countdownLabelsFor,
  type Locale,
  type Translator,
} from './i18n'
import { planForVisit, planUrl, plannableRules, readSavedPlan, visitMonthOptions, type SavedPlan } from './lib/plan'
import { isPushCoveredTemple, readSubscribedTempleIds } from './lib/push'
import { portalChecks, upcomingForTemple, upcomingQuotas } from './lib/quota'
import { quotaShareText, whatsappShareUrl, xShareUrl } from './lib/share'
import { SITE_URL, templeUrl } from './lib/site'
import { defaultTripMonthKey, planTirumalaTripMonth, tripMonthOptions } from './lib/tripPlanner'
import { RELEASE_WINDOW_AFTER_MS, currentRelease, inReleaseWindow } from './lib/morning'
import { verifyPortalInput } from './lib/verifyDomain'
import type { CrowdLevel, DayCrowd, Region, Temple, UpcomingQuota } from './types'
import { MyTemples } from './components/MyTemples'
import { RECENT_KEY, pushRecent, readIdList } from './lib/myTemples'
import { SheetTabs, type SheetTab } from './components/SheetTabs'
import { ThemeToggle } from './components/ThemeToggle'

/** Only needed when someone prints. Fetched when a temple panel opens, so it is cached for offline use. */
const loadVisitSheet = () => import('./components/VisitSheet')
type VisitSheetProps = Parameters<typeof import('./components/VisitSheet').VisitSheet>[0]
function VisitSheetUnavailable({ onDone }: VisitSheetProps) {
  // Offline and never fetched: close quietly instead of breaking the page.
  useEffect(() => onDone(), [onDone])
  return null
}
const VisitSheet = lazy(() =>
  loadVisitSheet()
    .then((module): { default: (props: VisitSheetProps) => ReactNode } => ({ default: module.VisitSheet }))
    .catch(() => ({ default: VisitSheetUnavailable })),
)

interface I18n {
  locale: Locale
  t: Translator
}


function crowdLabel(t: Translator, level: CrowdLevel): string {
  return t(
    level === 'calm'
      ? 'crowdCalm'
      : level === 'moderate'
        ? 'crowdModerate'
        : level === 'high'
          ? 'crowdHigh'
          : level === 'extreme'
            ? 'crowdExtreme'
            : 'crowdClosed',
  )
}

/** Native-script temple name (transliterated); English kept for portal matching. */
function displayName(locale: Locale, temple: Temple) {
  const native = templeName(locale, temple.id)
  return {
    short: native?.short ?? temple.shortName,
    name: native?.name ?? temple.name,
    place: native?.place ?? `${temple.city}, ${temple.state}`,
    deity: native?.deity ?? temple.deity,
  }
}

function displayQuotaTitle(locale: Locale, ruleId: string, englishTitle: string): string {
  return quotaTitle(locale, ruleId) ?? englishTitle
}

function weekdayLabels(locale: Locale): string[] {
  const fmt = new Intl.DateTimeFormat(intlTag(locale), { weekday: 'short', timeZone: 'UTC' })
  // 2023-01-01 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2023, 0, 1 + i))))
}
const FLAGSHIP_PREVIEW = 4
const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000

type FilterTab = Region | 'All' | 'Saved'

/** Lets any quota card open release-day mode without threading a prop through every list. */
const ReleaseModeContext = createContext<(quota: UpcomingQuota) => void>(() => undefined)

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

function motifLabel(t: Translator, tradition: Temple['tradition']): string {
  return t(
    tradition === 'vishnu'
      ? 'motifVishnu'
      : tradition === 'shiva'
        ? 'motifShiva'
        : tradition === 'devi'
          ? 'motifDevi'
          : tradition === 'krishna'
            ? 'motifKrishna'
            : tradition === 'sikh'
              ? 'motifSikh'
              : tradition === 'sai'
                ? 'motifSai'
                : tradition === 'ayyappa'
                  ? 'motifAyyappa'
                  : tradition === 'ganesha'
                    ? 'motifGanesha'
                    : 'motifRama',
  )
}

function ShareImageButton({ quota, t, locale }: { quota: UpcomingQuota; t: Translator; locale: Locale }) {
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
            const outcome = await shareCardImage(buildShareCardModel(quota, new Date()), quotaShareText(quota, locale))
            setState(outcome === 'downloaded' ? 'downloaded' : 'idle')
          } catch {
            setState('error')
          }
        }}
      >
        {state === 'busy' ? t('makingImage') : t('shareImage')}
      </button>
      {state === 'downloaded' ? <span className="muted">{t('imageSaved')}</span> : null}
      {state === 'error' ? <span className="muted">{t('imageError')}</span> : null}
    </>
  )
}

function QuotaCard({ quota, now, locale, t }: { quota: UpcomingQuota; now: Date } & I18n) {
  const [reminded, setReminded] = useState(false)
  const msLeft = quota.opensAt.getTime() - now.getTime()
  const isUrgent = msLeft > 0 && msLeft <= FORTY_EIGHT_HOURS_MS
  const trust = trustFromSourceKind(quota.sourceKind)
  const timePrefix =
    quota.kind === 'daily-check'
      ? t('dailyCheck')
      : trust.kind === 'confirmed'
        ? t('prefixOpens')
        : trust.kind === 'reported'
          ? t('prefixReported')
          : t('trustExpected')
  const openReleaseMode = useContext(ReleaseModeContext)
  const temple = getTemple(quota.templeId)
  const nativeTemple = temple ? displayName(locale, temple).short : quota.templeName
  const nativeTitle = displayQuotaTitle(locale, quota.ruleId, quota.title)
  const detail = quotaDetail(locale, quota.ruleId) ?? quota.detail

  return (
    <article className={`quota-card panel${isUrgent ? ' urgent' : ''}`}>
      <div className="row">
        <a className="badge badge-link" href={quota.officialUrl} target="_blank" rel="noopener noreferrer">
          {t('officialBadge', { domain: quota.officialDomain })} ↗
        </a>
        {quota.kind === 'daily-check' ? null : <TrustBadge trust={trust} t={t} />}
        {isUrgent ? <span className="badge urgent-badge">{t('within48')}</span> : null}
      </div>
      <strong>
        {nativeTemple} — {nativeTitle}
      </strong>
      {locale !== 'en' ? (
        <small className="orig-name">
          {quota.templeName} — {quota.title}
        </small>
      ) : null}
      <div className="quota-meta">
        {t('quotaFor', {
          label: localizeForLabel(locale, quota.forLabel),
          prefix: timePrefix,
          date: formatIstDateTime(quota.opensAt, intlTag(locale)),
        })}{' '}
        <span className="countdown">{formatCountdown(msLeft, countdownLabelsFor(t))}</span>
      </div>
      {quota.source ? (
        <p className="source">
          {t('sourceLine', { explain: trustExplain(t, trust.kind), source: localizeSource(locale, quota.source) })}
          <SourceLink url={quota.sourceUrl} t={t} />
        </p>
      ) : null}
      <p className="muted">{detail}</p>
      <div className="row">
        <a className="btn saffron" href={googleCalendarUrl(quota, locale)} target="_blank" rel="noopener noreferrer">
          {t('googleCalendar')}
        </a>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            downloadQuotaIcs(quota, locale)
            setReminded(true)
          }}
        >
          {t('downloadIcs')}
        </button>
        <ShareImageButton quota={quota} t={t} locale={locale} />
        {inReleaseWindow(quota, now) ? (
          <button className="btn" type="button" onClick={() => openReleaseMode(quota)}>
            {t('releaseDayMode')}
          </button>
        ) : null}
        <a className="btn secondary" href={quota.officialUrl} target="_blank" rel="noopener noreferrer">
          {t('officialPortal')}
        </a>
        {reminded ? (
          <span className="muted" role="status">
            {t('icsSaved', { domain: quota.officialDomain })}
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

function TirumalaPlanner({ temple, now, locale, t }: { temple: Temple; now: Date } & I18n) {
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
      <h2 className="section-title" id="plan-title">{t('planTitle')}</h2>
      <p className="muted">{t('planIntro')}</p>
      <label className="field">
        <span>{t('planWhat')}</span>
        <select value={plan.ruleId} onChange={(event) => update({ ruleId: event.target.value })}>
          {rules.map((rule) => (
            <option key={rule.id} value={rule.id}>
              {displayQuotaTitle(locale, rule.id, rule.title)}
              {locale !== 'en' ? ` (${rule.title})` : ''}
            </option>
          ))}
        </select>
      </label>
      <div className="field">
        <span id="visit-label">{t('planWhen')}</span>
        <div className="pills" role="group" aria-labelledby="visit-label" ref={pillsRef}>
          {months.map((month) => (
            <button
              key={month.key}
              type="button"
              aria-pressed={plan.visit === month.key}
              className={`pill${plan.visit === month.key ? ' active' : ''}`}
              onClick={() => update({ visit: month.key })}
            >
              {localizeForLabel(locale, month.label)}
              {planForVisit(temple, plan.ruleId, month.year, month.month, now)?.status === 'released'
                ? t('openedSuffix')
                : ''}
            </button>
          ))}
        </div>
      </div>
      {result ? (
        <div className={`plan-result ${result.status}`} aria-live="polite">
          {result.status === 'upcoming' ? (
            <>
              <p className="plan-kicker">{t('planExpectedOpening', { label: localizeForLabel(locale, result.visit.label) })}</p>
              <p className="plan-date">{formatIstDateTime(result.quota.opensAt, intlTag(locale))} IST</p>
              <p className="countdown plan-countdown">{formatCountdown(result.msUntil, countdownLabelsFor(t))}</p>
              {result.rule.source ? (
                <p className="source">
                  {t('planSource', { source: localizeSource(locale, result.rule.source) })}
                  <SourceLink url={result.rule.sourceUrl} t={t} />
                </p>
              ) : null}
              <div className="row">
                <a className="btn saffron" href={googleCalendarUrl(result.quota, locale)} target="_blank" rel="noopener noreferrer">
                  {t('addGoogleCalendar')}
                </a>
                <button className="btn secondary" type="button" onClick={() => { downloadQuotaIcs(result.quota, locale); setReminded(true) }}>
                  {t('downloadIcs')}
                </button>
                <ShareImageButton quota={result.quota} t={t} locale={locale} />
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => {
                    const url = planUrl(SITE_URL, plan)
                    if (navigator.share) void navigator.share({ title: t('planTitle'), text: quotaShareText(result.quota, locale), url }).catch(() => undefined)
                    else void navigator.clipboard?.writeText(url).then(() => setCopied(true))
                  }}
                >
                  {copied ? t('linkCopied') : t('sharePlanLink')}
                </button>
              </div>
              {reminded ? <p className="muted">{t('reminderDownloaded')}</p> : null}
            </>
          ) : (
            <>
              <p className="plan-kicker">{t('alreadyOpened')}</p>
              <p className="plan-date">{t('quotaOpened', { label: localizeForLabel(locale, result.visit.label) })}</p>
              <p className="muted">{t('checkLeft', { domain: temple.officialDomain })}</p>
              <div className="row">
                <a className="btn" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  {t('openOfficialPortal')}
                </a>
              </div>
            </>
          )}
        </div>
      ) : null}
    </section>
  )
}

function CrowdCalendar({ temple, locale, t }: { temple: Temple } & I18n) {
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
  const monthLabel = formatIstMonthYear(year, month, intlTag(locale))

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
          {t('previous')}
        </button>
        <strong>{monthLabel}</strong>
        <button className="btn secondary" type="button" onClick={() => shift(1)}>
          {t('next')}
        </button>
      </div>
      <div className="calendar" role="grid" aria-label={t('crowdCalendarAria', { name: displayName(locale, temple).short, month: monthLabel })}>
        <div className="calendar-row" role="row">
          {weekdayLabels(locale).map((day) => (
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
                    aria-label={`${dateNum} ${monthLabel}, ${crowdLabel(t, day.level)}${isPast ? t('pastDaySuffix') : ''}`}
                    aria-pressed={isSelected}
                    aria-current={isToday ? 'date' : undefined}
                    className={`day ${day.level}${isSelected ? ' selected' : ''}${isPast ? ' past' : ''}`}
                    onClick={() => setSelected(dateNum)}
                  >
                    <span>{dateNum}</span>
                    {day.level === 'closed' ? <small className="closed-mark">{t('closedMark')}</small> : null}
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
            {crowdLabel(t, level)}
          </span>
        ))}
      </div>
      <p className="note">
        {selected} {monthLabel} · {crowdLabel(t, selectedCrowd.level)} · {localizeReasons(locale, selectedCrowd.reasons).join(' · ')}
      </p>
      <div className="best-days">
        <strong>
          {best.rolledOver
            ? t('bestDaysNext', { month: formatIstMonthYear(best.year, best.month, intlTag(locale)) })
            : t('bestDays')}
        </strong>
        {best.days.length === 0 ? (
          <span className="muted">
            {temple.id === 'kedarnath-badrinath' ? t('noCalmWinter') : t('noCalm')}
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
                {dayNum} · {crowdLabel(t, day.level)}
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
  isSaved,
  onToggleSave,
  locale,
  t,
}: {
  temple: Temple
  now: Date
  onClose: () => void
  subscribedPushIds: string[]
  onSubscribedPushChange: (ids: string[]) => void
  isSaved: boolean
  onToggleSave: (id: string) => void
} & I18n) {
  const native = displayName(locale, temple)
  const quotas = upcomingForTemple(temple, now)
  const checks = portalChecks(temple)
  const dressRule = dressRuleFor(temple.id)
  const sheetRef = useRef<HTMLElement>(null)
  const onCloseRef = useRef(onClose)
  const [copied, setCopied] = useState(false)
  const [printing, setPrinting] = useState(false)
  const stopPrinting = useCallback(() => setPrinting(false), [])
  const [tab, setTab] = useState<SheetTab>('overview')
  const changeTab = useCallback((next: SheetTab) => {
    setTab(next)
    // Start the new panel at its top.
    sheetRef.current?.scrollTo?.({ top: 0 })
  }, [])

  useEffect(() => {
    void loadVisitSheet().catch(() => undefined)
  }, [])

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
      void navigator.share({ title: native.name, text: t('shareTempleText', { name: native.name }), url }).catch(() => undefined)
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
            {t('close')}
          </button>
          <button className="btn secondary sheet-save" type="button" aria-pressed={isSaved} onClick={() => onToggleSave(temple.id)}>
            {isSaved ? t('mtInList') : t('mtSaveSheet')}
          </button>
        </div>
        <SheetTabs current={tab} onChange={changeTab} t={t} />

        {tab === 'overview' ? (
          <div role="tabpanel" id="sheet-panel-overview" aria-labelledby="sheet-tab-overview" className="sheet-panel">
            <TempleSketch templeId={temple.id} className="sheet-sketch" />
            <p className="brand-kicker">{native.place}</p>
            <div className="title-with-motif">
              <TraditionMotif tradition={temple.tradition} label={motifLabel(t, temple.tradition)} />
              <h2 id="temple-title">{native.name}</h2>
            </div>
            {locale !== 'en' ? <p className="orig-name">{temple.name}</p> : null}
            <div className="row">
              <span className={`badge${temple.domainUnconfirmed ? ' badge-warn' : ''}`}>
                {temple.domainUnconfirmed
                  ? t('siteUnconfirmedBadge', { domain: temple.officialDomain })
                  : t('officialDomainOnly', { domain: temple.officialDomain })}
              </span>
              {temple.flagship ? <span className="badge flagship">{t('flagshipShowcase')}</span> : null}
            </div>
            <p>{templeProse(locale, temple, 'summary')}</p>
            <TodayAtGlance temple={temple} now={now} locale={locale} t={t} />
            <div className="quick-facts">
              <div className="check">
                <h4>{t('darshanTimings')}</h4>
                <p>{templeProse(locale, temple, 'darshanTimings')}</p>
              </div>
              <div className="check">
                <h4>{t('nearestTrain')}</h4>
                <p>{templeProse(locale, temple, 'nearestRail')}</p>
              </div>
              <div className="check">
                <h4>{t('nearestAirport')}</h4>
                <p>{templeProse(locale, temple, 'nearestAirport')}</p>
              </div>
            </div>
            {quotas[0] ? (
              <div className="sheet-next">
                <h3 className="section-title compact">{t('stNextOpening')}</h3>
                <QuotaCard quota={quotas[0]} now={now} locale={locale} t={t} />
                <button className="btn secondary" type="button" onClick={() => changeTab('book')}>
                  {t('stAllBookings')} ›
                </button>
              </div>
            ) : null}
            <p className="muted">{templeProse(locale, temple, 'officialNote')}</p>
            <div className="row">
              <a className="btn" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                {temple.domainUnconfirmed ? t('openListedSite') : t('openOfficialPortal')}
              </a>
              <a className="btn secondary" href={whatsappShareUrl(temple, quotas[0], now, locale)} target="_blank" rel="noopener noreferrer">
                {t('whatsappShare')}
              </a>
              <a className="btn secondary" href={xShareUrl(temple, quotas[0], locale)} target="_blank" rel="noopener noreferrer">
                {t('shareOnX')}
              </a>
              <button className="btn secondary" type="button" onClick={handleCopyOrShare}>
                {copied ? t('copied') : t('shareCopyLink')}
              </button>
              <a className="btn secondary" href={locale === 'en' ? `/temple/${temple.id}/` : `/${locale}/temple/${temple.id}/`}>
                {t('templeGuidePage')}
              </a>
              <button className="btn secondary" type="button" onClick={() => setPrinting(true)} aria-describedby="print-hint">
                <span className="btn-icon" aria-hidden="true">🖨</span>
                {t('printVisitSheet')}
              </button>
            </div>
            <p className="muted small" id="print-hint">
              {t('visitSheetHint')}
            </p>
            <YatraCardMaker key={temple.id} temple={temple} now={now} locale={locale} t={t} />
          </div>
        ) : (
          <h2 className="sheet-mini-title" id="temple-title">
            {native.name}
          </h2>
        )}

        {printing ? (
          <Suspense fallback={null}>
            <VisitSheet temple={temple} quotas={quotas} now={now} locale={locale} t={t} onDone={stopPrinting} />
          </Suspense>
        ) : null}

        {tab === 'book' ? (
          <div role="tabpanel" id="sheet-panel-book" aria-labelledby="sheet-tab-book" className="sheet-panel">
            {isPushCoveredTemple(temple.id) ? (
              <PushReminderControl
                templeId={temple.id}
                templeName={native.short}
                subscribedIds={subscribedPushIds}
                t={t}
                onSubscribedChange={onSubscribedPushChange}
                variant="sheet"
              />
            ) : (
              <p className="note push-note">{t('pushTempleNotCovered')}</p>
            )}

            <h3 className="section-title">{t('upcomingQuotas')}</h3>
            {quotas.length > 0 ? (
              <div className="quota-list">
                {quotas.map((quota) => (
                  <QuotaCard key={quota.ruleId} quota={quota} now={now} locale={locale} t={t} />
                ))}
              </div>
            ) : (
              <p className="note">{t('awaitingNote', { domain: temple.officialDomain })}</p>
            )}
            {checks.length > 0 ? (
              <div className="check-list">
                <h4>{t('checkOfficialSite')}</h4>
                <ul>
                  {checks.map((rule) => (
                    <li key={rule.id}>
                      <strong>{displayQuotaTitle(locale, rule.id, rule.title)}.</strong>{' '}
                      {quotaDetail(locale, rule.id) ?? rule.detail}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="check">
              <h4>{t('freeNotes')}</h4>
              <p>{templeProse(locale, temple, 'freeDarshan')}</p>
              <p>{templeProse(locale, temple, 'bookingNotes')}</p>
            </div>
            <BookingRehearsal key={`rh-${temple.id}`} temple={temple} quotas={quotas} now={now} locale={locale} t={t} />
          </div>
        ) : null}

        {tab === 'visit' ? (
          <div role="tabpanel" id="sheet-panel-visit" aria-labelledby="sheet-tab-visit" className="sheet-panel">
            {dressRule ? (
              <>
                <h3 className="section-title">{t('whatToWearTitle')}</h3>
                <DressCodeCard rule={dressRule} temple={temple} locale={locale} t={t} />
              </>
            ) : null}
            <FirstVisit temple={temple} locale={locale} t={t} />
            <BeforeYouGo temple={temple} now={now} locale={locale} t={t} />
            <FamilyChecklist key={`fc-${temple.id}`} temple={temple} locale={locale} t={t} />
            <h3 className="section-title">{t('checklistTitle')}</h3>
            <ul>
              {templeChecklist(locale, temple).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {tab === 'festivals' ? (
          <div role="tabpanel" id="sheet-panel-festivals" aria-labelledby="sheet-tab-festivals" className="sheet-panel">
            <TempleFestivals templeId={temple.id} now={now} locale={locale} t={t} />
            <h3 className="section-title">{t('crowdTitle')}</h3>
            <p className="muted">{t('crowdNote')}</p>
            <CrowdCalendar temple={temple} locale={locale} t={t} />
          </div>
        ) : null}

        {locale !== 'en' ? <p className="muted">{t('detailsEnglishNote')}</p> : null}
        <p className="note">{t('verifyFinalNote', { domain: temple.officialDomain })}</p>
      </aside>
    </div>
  )
}

function TripMonthPlanner({ tirumala, now, locale, t }: { tirumala: Temple; now: Date } & I18n) {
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
          <p className="brand-kicker">{t('tripKicker')}</p>
          <h2 className="section-title compact" id="trip-planner-title">
            {t('tripTitle')}
          </h2>
        </div>
        <label className="month-picker">
          <span>{t('tripTargetMonth')}</span>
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
                {localizeForLabel(locale, opt.label)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="trip-answer">
        {t('tripAnswer', {
          visit: localizeForLabel(locale, plan.visitLabel),
          window: localizeForLabel(locale, plan.bookingWindowLabel),
        })}
      </p>

      <div className="best-days">
        <strong>{t('tripCalmest', { label: localizeForLabel(locale, plan.visitLabel) })}</strong>
        {plan.calmDays.length === 0 ? (
          <span className="muted">{t('tripPeak')}</span>
        ) : (
          plan.calmDays.map((day) => (
            <span className="tag" key={day.date}>
              {Number(day.date.slice(-2))} {localizeForLabel(locale, plan.visitLabel).split(' ')[0]} · {crowdLabel(t, day.level)}
            </span>
          ))
        )}
      </div>

      <div className="bundle-list" role="group" aria-label={t('tripSelectAria')}>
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
                <strong>{displayQuotaTitle(locale, quota.ruleId, quota.title)}</strong>
                <small>
                  {t('tripExpectedAt', { date: formatIstDateTime(quota.opensAt, intlTag(locale)) })}
                  {quota.passed ? t('windowPassed') : ''}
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
            downloadQuotaBundleIcs(selectedQuotas, `ttd-${selectedOption.key}`, locale)
            setBundleDone(true)
          }}
        >
          {selectedQuotas.length === 1
            ? t('downloadBundleOne')
            : t('downloadBundle', { n: selectedQuotas.length })}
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
          {activeSelection.length === plan.quotas.length ? t('clearAll') : t('selectAll8')}
        </button>
        {bundleDone ? (
          <span className="muted" role="status">
            {t('bundleDone', { domain: tirumala.officialDomain })}
          </span>
        ) : null}
      </div>
    </section>
  )
}

function FakeSiteChecker({ onOpenTemple, locale, t }: { onOpenTemple: (id: string) => void } & I18n) {
  const [input, setInput] = useState('')
  const result = useMemo(() => verifyPortalInput(input, TEMPLES), [input])

  return (
    <section className="panel tool-panel" id="verify-site" aria-labelledby="verify-site-title">
      <p className="brand-kicker">{t('checkerKicker')}</p>
      <h2 className="section-title compact" id="verify-site-title">
        {t('checkerTitle')}
      </h2>
      <p className="muted">{t('checkerIntro')}</p>
      <div className="verifier-bar">
        <input
          className="search"
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t('checkerPlaceholder')}
          aria-label={t('checkerAria')}
        />
        {input ? (
          <button className="btn secondary" type="button" onClick={() => setInput('')}>
            {t('clear')}
          </button>
        ) : null}
      </div>
      <div className="row verifier-examples">
        <span className="muted">{t('tryLabel')}</span>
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
          <strong>{t('verifiedTitle', { name: displayName(locale, result.temple).name })}</strong>
          <p>
            {t('verifiedBody', {
              host: result.normalizedHost ?? '',
              name: displayName(locale, result.temple).short,
              place: displayName(locale, result.temple).place,
            })}
            {result.isInsecureHttp ? t('verifiedInsecure') : ''}
          </p>
          <div className="row">
            <a className="btn" href={result.temple.officialUrl} target="_blank" rel="noopener noreferrer">
              {t('openSafePortal')}
            </a>
            <button className="btn secondary" type="button" onClick={() => onOpenTemple(result.temple!.id)}>
              {t('openPlanner')}
            </button>
          </div>
        </div>
      ) : null}

      {result.status === 'unconfirmed' && result.temple ? (
        <div className="verdict unverified" role="status">
          <strong>{t('checkerUnconfirmedTitle')}</strong>
          <p>
            {t('checkerUnconfirmedBody', {
              host: result.normalizedHost ?? '',
              name: displayName(locale, result.temple).short,
            })}
          </p>
        </div>
      ) : null}

      {result.status === 'lookalike' && result.temple ? (
        <div className="verdict unverified" role="status">
          <strong>{t('checkerLookalikeTitle')}</strong>
          <p>
            {t('checkerLookalikeBody', {
              host: result.normalizedHost ?? '',
              name: displayName(locale, result.temple).short,
            })}
          </p>
          <div className="row">
            <a className="btn" href={result.temple.officialUrl} target="_blank" rel="noopener noreferrer">
              {t('openRealSite', { domain: result.temple.officialDomain })}
            </a>
          </div>
        </div>
      ) : null}

      {result.status === 'unverified' ? (
        <div className="verdict caution" role="status">
          <strong>{t('checkerNotListedTitle')}</strong>
          <p>{t('checkerNotListedBody', { host: result.normalizedHost ?? '' })}</p>
          {result.suggestions.length > 0 ? (
            <div className="row">
              <span className="muted">{t('officialSitesLabel')}</span>
              {result.suggestions.map((temple) => (
                <a key={temple.id} className="btn secondary" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  {t(temple.domainUnconfirmed ? 'listedNameDomain' : 'officialNameDomain', { name: displayName(locale, temple).short, domain: temple.officialDomain })}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {result.status === 'invalid' ? (
        <div className="verdict invalid" role="status">
          <strong>{t('invalidTitle')}</strong> {t('invalidBody')}
        </div>
      ) : null}
    </section>
  )
}

export default function App() {
  const now = useNow()
  // Static shell in index.html owns the header, hero and <main>; React portals the live clock,
  // language bar and footer into it, and localizes shell text via data-i18n attributes.
  const clockTarget = typeof document === 'undefined' ? null : document.getElementById('shell-clock')
  const footerTarget = typeof document === 'undefined' ? null : document.getElementById('shell-footer')
  const langTarget = typeof document === 'undefined' ? null : document.getElementById('shell-lang')
  const themeTarget = typeof document === 'undefined' ? null : document.getElementById('shell-theme')
  const [locale, setLocale] = useState<Locale>(() =>
    resolveLocale({
      stored: window.localStorage.getItem(LANG_STORAGE_KEY),
      urlParam: new URLSearchParams(window.location.search).get('lang'),
      browserLangs: navigator.languages,
    }),
  )
  const t = useMemo(() => makeTranslator(locale), [locale])
  const [localeLoaded, setLocaleLoaded] = useState(0)
  useEffect(() => {
    let cancelled = false
    void loadLocale(locale).then(() => {
      if (!cancelled) setLocaleLoaded((n) => n + 1)
    })
    return () => {
      cancelled = true
    }
  }, [locale])

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, locale)
    } catch {
      /* private mode */
    }
    document.documentElement.lang = locale
    document.title = t('metaTitle')
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t('metaDescription'))
    document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n as Parameters<Translator>[0])
    })
    document.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria as Parameters<Translator>[0]))
    })
    const url = new URL(window.location.href)
    if (locale === 'en') url.searchParams.delete('lang')
    else url.searchParams.set('lang', locale)
    window.history.replaceState(null, '', url)
  }, [locale, t, localeLoaded])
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
  const [releaseKey, setReleaseKey] = useState<string | null>(null)
  const [subscribedPushIds, setSubscribedPushIds] = useState<string[]>(() => readSubscribedTempleIds())
  const [favourites, setFavourites] = useState<string[]>(() => {
    try {
      return JSON.parse(window.localStorage.getItem('darshan-favourites') ?? '[]') as string[]
    } catch {
      return []
    }
  })

  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const stored = readIdList(window.localStorage.getItem(RECENT_KEY), TEMPLES.map((temple) => temple.id))
      const fromUrl = templeFromUrl()
      return fromUrl && getTemple(fromUrl) ? pushRecent(stored, fromUrl) : stored
    } catch {
      return []
    }
  })
  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(recent))
    } catch {
      /* private mode */
    }
  }, [recent])

  const savedTemples = useMemo(
    () => TEMPLES.filter((temple) => favourites.includes(temple.id)),
    [favourites],
  )

  const temples = useMemo(() => {
    const base = filterTab === 'Saved' ? savedTemples : TEMPLES
    const regionFilter: Region | 'All' = filterTab === 'Saved' ? 'All' : filterTab
    const hasNativeScript = [...query].some((ch) => (ch.codePointAt(0) ?? 0) > 127)
    const matched = hasNativeScript && locale !== 'en' ? [] : filterTemples(base, query, regionFilter)
    const needle = query.trim()
    if (!needle || locale === 'en') return matched
    const seen = new Set(matched.map((temple) => temple.id))
    const nativeMatches = base.filter((temple) => {
      if (seen.has(temple.id)) return false
      if (regionFilter !== 'All' && temple.region !== regionFilter) return false
      const native = displayName(locale, temple)
      return [native.short, native.name, native.place, native.deity].some((value) =>
        value.includes(needle),
      )
    })
    return [...matched, ...nativeMatches]
  }, [query, filterTab, savedTemples, locale])

  const others = useMemo(
    () => upcomingQuotas(TEMPLES.filter((temple) => !temple.flagship), now, 6),
    [now],
  )
  const active = activeId ? getTemple(activeId) : undefined
  const flagship = getTemple('tirumala')
  const flagshipQuotas = useMemo(() => (flagship ? upcomingForTemple(flagship, now) : []), [flagship, now])
  const shownFlagship = showAllFlagship ? flagshipQuotas : flagshipQuotas.slice(0, FLAGSHIP_PREVIEW)

  const setActiveId = useCallback((id: string | null) => {
    setActiveIdState(id)
    syncTempleInUrl(id)
    if (id && getTemple(id)) setRecent((prev) => pushRecent(prev, id))
  }, [])

  const closeSheet = useCallback(() => {
    setActiveId(null)
  }, [setActiveId])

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
      {clockTarget ? createPortal(formatIstClock(now, intlTag(locale)), clockTarget) : null}
      {themeTarget ? createPortal(<ThemeToggle t={t} />, themeTarget) : null}
      {langTarget
        ? createPortal(
            <div className="lang-picker">
              <label htmlFor="lang-select">
                <span aria-hidden="true">🌐 </span>
                {t('language')}
              </label>
              <select
                id="lang-select"
                className="lang-select"
                value={locale}
                lang={locale}
                onChange={(event) => setLocale(event.target.value as Locale)}
              >
                {LOCALES.map((item) => (
                  <option key={item.code} value={item.code} lang={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>,
            langTarget,
          )
        : null}
      {!isOnline ? (
        <p className="note offline-note" role="status">
          {t('offlineNote', { date: DATA_LAST_REVIEWED_LABEL })}
        </p>
      ) : null}

      <MyTemples
        favourites={favourites}
        recent={recent}
        now={now}
        onOpenTemple={setActiveId}
        onToggleSave={toggleFavourite}
        locale={locale}
        t={t}
      />

      <HomeFinder onOpenTemple={setActiveId} locale={locale} t={t} />

      {bannerRelease ? (
        <ReleaseBanner quota={bannerRelease} now={now} onOpen={() => openReleaseMode(bannerRelease)} locale={locale} t={t} />
      ) : null}

      <NextOpenings quotas={allUpcoming} now={now} onOpenTemple={setActiveId} locale={locale} t={t} />

      <WhatToWear onOpenTemple={setActiveId} locale={locale} t={t} />

      <details className="trust-strip">
        <summary data-details={t('detailsLabel')} data-hide={t('hideLabel')}>
          <strong>{t('trustStripTitle')}</strong> {t('trustStripSummary')}
        </summary>
        <p>
          {t('trustStripBody')} <a href="#verify-site">{t('trustStripLink')}</a> {t('trustStripBodyEnd')}
        </p>
      </details>

      {flagship ? (
        <section>
          <PushReminderControl
            templeId={flagship.id}
            templeName={displayName(locale, flagship).short}
            subscribedIds={subscribedPushIds}
            onSubscribedChange={setSubscribedPushIds}
            variant="hero"
            t={t}
          />
          <TirumalaPlanner temple={flagship} now={now} locale={locale} t={t} />
          <h2 className="section-title" id="quotas">{t('flagshipQuotas')}</h2>
          <TtdTimelineBar quotas={flagshipQuotas} now={now} locale={locale} t={t} />
          <div className="quota-list">
            {shownFlagship.map((quota) => (
              <QuotaCard key={quota.ruleId} quota={quota} now={now} locale={locale} t={t} />
            ))}
          </div>
          {flagshipQuotas.length > FLAGSHIP_PREVIEW ? (
            <button className="btn secondary more" type="button" onClick={() => setShowAllFlagship((value) => !value)}>
              {showAllFlagship ? t('showFewer') : t('showAllQuotas', { n: flagshipQuotas.length })}
            </button>
          ) : null}
          <p className="note">{t('expectedNote', { domain: flagship.officialDomain })}</p>
          <SubscribeFeed t={t} locale={locale} />
        </section>
      ) : null}

      <ReleaseCalendar now={now} onOpenTemple={setActiveId} locale={locale} t={t} />

      <FestivalCalendar now={now} onOpenTemple={setActiveId} locale={locale} t={t} />

      {flagship ? <TripMonthPlanner tirumala={flagship} now={now} locale={locale} t={t} /> : null}

      <PilgrimagePlanner now={now} locale={locale} t={t} />

      <SacredCollections onOpenTemple={setActiveId} locale={locale} t={t} />

      <DarshanJournal locale={locale} t={t} />

      <FakeSiteChecker onOpenTemple={setActiveId} locale={locale} t={t} />

      <section>
        <h2 className="section-title" id="temples">{t('templesTitle')}</h2>
        {locale !== 'en' ? <p className="muted">{t('detailsEnglishNote')}</p> : null}

        {savedTemples.length > 0 ? (
          <div className="saved-strip" aria-label={t('savedTemplesLabel')}>
            <strong>{t('savedStrip', { n: savedTemples.length })}</strong>
            {savedTemples.map((temple) => (
              <button
                key={temple.id}
                type="button"
                className="tag tag-btn"
                onClick={() => setActiveId(temple.id)}
              >
                {displayName(locale, temple).short}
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
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchLabel')}
          />
          <div className="pills" role="group" aria-label={t('filterLabel')}>
            {REGIONS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filterTab === item}
                className={`pill${filterTab === item ? ' active' : ''}`}
                onClick={() => setFilterTab(item)}
              >
                {t(
                  item === 'All'
                    ? 'regionAll'
                    : item === 'South'
                      ? 'regionSouth'
                      : item === 'North'
                        ? 'regionNorth'
                        : item === 'West'
                          ? 'regionWest'
                          : item === 'East'
                            ? 'regionEast'
                            : item === 'Central'
                              ? 'regionCentral'
                              : item === 'Himalaya'
                                ? 'regionHimalaya'
                                : 'regionNortheast',
                )}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={filterTab === 'Saved'}
              className={`pill${filterTab === 'Saved' ? ' active' : ''}`}
              onClick={() => setFilterTab('Saved')}
            >
              {t('savedFilter', { n: savedTemples.length })}
            </button>
          </div>
        </div>

        {query || filterTab !== 'All' ? (
          <p className="muted" role="status">
            {t('shownCount', { n: temples.length, total: TEMPLES.length })}
          </p>
        ) : null}
        <div className="temple-grid">
          {temples.map((temple) => {
            const isSaved = favourites.includes(temple.id)
            const native = displayName(locale, temple)
            return (
              <article className="card" key={temple.id}>
                <TempleSketch templeId={temple.id} className="card-sketch" />
                <div className="row">
                  <span className={`badge${temple.domainUnconfirmed ? ' badge-warn' : ''}`}>
                    {temple.domainUnconfirmed
                      ? t('siteUnconfirmedBadge', { domain: temple.officialDomain })
                      : t('officialBadge', { domain: temple.officialDomain })}
                  </span>
                  {temple.flagship ? <span className="badge flagship">{t('flagship')}</span> : null}
                </div>
                <div className="title-with-motif">
                  <TraditionMotif tradition={temple.tradition} label={motifLabel(t, temple.tradition)} />
                  <h3>{native.short}</h3>
                </div>
                {locale !== 'en' ? <p className="orig-name">{temple.shortName}</p> : null}
                <p className="muted">
                  {native.place} · {native.deity}
                </p>
                <p>{templeProse(locale, temple, 'summary')}</p>
                <div className="row">
                  <button className="btn" type="button" onClick={() => setActiveId(temple.id)}>
                    {t('openPlanner')}
                  </button>
                  <a className="btn secondary" href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                    {temple.domainUnconfirmed ? t('listedSite') : t('officialSite')}
                  </a>
                  <a className="btn secondary" href={locale === 'en' ? `/temple/${temple.id}/` : `/${locale}/temple/${temple.id}/`}>
                    {t('guide')}
                  </a>
                  <button
                    className="btn secondary"
                    type="button"
                    aria-pressed={isSaved}
                    onClick={() => toggleFavourite(temple.id)}
                  >
                    {isSaved ? t('saved') : t('save')}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
        {temples.length === 0 ? (
          <div className="note empty">
            <p>
              {filterTab === 'Saved' && savedTemples.length === 0 ? t('emptySaved') : t('emptySearch')}
            </p>
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                setQuery('')
                setFilterTab('All')
              }}
            >
              {t('showAll20')}
            </button>
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="section-title" id="others">{t('othersTitle')}</h2>
        {others.length > 0 ? (
          <div className="quota-list">
            {others.map((quota) => (
              <QuotaCard key={`${quota.templeId}-${quota.ruleId}`} quota={quota} now={now} locale={locale} t={t} />
            ))}
          </div>
        ) : (
          <p className="note">{t('othersEmpty')}</p>
        )}
      </section>

      {footerTarget
        ? createPortal(
            <footer className="footer">
        <p>{t('footerReviewed', { date: DATA_LAST_REVIEWED_LABEL })}</p>
        <p>
          <a href="#plan">{t('navPlan')}</a> · <a href="#quotas">{t('navQuotas')}</a> ·{' '}
          <a href="#calendar">{t('navCalendar')}</a> · <a href="#festivals">{t('navFestivals')}</a> ·{' '}
          <a href="#trip-planner">{t('navTrip')}</a> ·{' '}
          <a href="#pilgrimage">{t('navPilgrimage')}</a> · <a href="#verify-site">{t('navVerify')}</a> ·{' '}
          <a href="#journal">{t('jnTitle')}</a> ·{' '}
          <a href="#temples">{t('footerTemples')}</a> ·{' '}
          <a href={`${SITE_URL}/`}>{SITE_URL.replace(/^https?:\/\//, '')}</a>
        </p>
        <p>
          {t('footerDisclaimer')} <a href="/temples/">{t('allGuides')}</a>
        </p>
      </footer>,
            footerTarget,
          )
        : null}

      <BottomNav t={t} />

      {releaseQuota ? <ReleaseDayMode quota={releaseQuota} now={now} onClose={() => setReleaseKey(null)} locale={locale} t={t} /> : null}

      {active ? (
        <TempleSheet
          temple={active}
          now={now}
          onClose={closeSheet}
          subscribedPushIds={subscribedPushIds}
          onSubscribedPushChange={setSubscribedPushIds}
          isSaved={favourites.includes(active.id)}
          onToggleSave={toggleFavourite}
          locale={locale}
          t={t}
        />
      ) : null}
    </ReleaseModeContext.Provider>
  )
}
