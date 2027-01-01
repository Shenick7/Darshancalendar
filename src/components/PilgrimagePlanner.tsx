import { useEffect, useMemo, useRef, useState } from 'react'
import { FESTIVAL_SOURCES } from '../data/festivals'
import { TEMPLES } from '../data/temples'
import type { TransportKind } from '../data/transport'
import { downloadFile } from '../lib/bookingIcs'
import { parseIsoDate } from '../lib/ist'
import { trustFromSourceKind } from '../lib/trust'
import {
  buildTripIcs,
  exportPlanFile,
  festivalsNear,
  importPlanFile,
  moveStop,
  tripLegs,
  type TripLeg,
} from '../lib/tripLegs'
import { downloadQuotaIcs } from '../lib/ics'
import { formatIstDateTime } from '../lib/ist'
import {
  crowdLabelText,
  displayTempleName,
  intlTag,
  localizeForLabel,
  quotaTitle,
  templeProse,
  localizeReasons,
  trustLabel,
  type DictKey,
  type I18nProps,
  type Locale,
  type Translator,
} from '../i18n'
import {
  MAX_STOPS,
  buildItinerary,
  decodePlan,
  defaultInput,
  encodePlan,
  sanitizeInput,
  todayIso,
  type ItineraryStop,
  type PilgrimageInput,
  type Transport,
} from '../lib/pilgrimage'
import { SITE_URL } from '../lib/site'
import type { UpcomingQuota } from '../types'
import { TrustBadge } from './TrustBadge'
import { CircuitCards } from './CircuitCards'
import { dateFormat } from '../lib/dateFormat'

import { TRIP_CHANGED_EVENT, TRIP_STORAGE_KEY as STORAGE_KEY } from '../lib/tripStore'

const HASH_KEY = 'trip='

function initialInput(): PilgrimageInput {
  if (typeof window === 'undefined') return defaultInput()
  const hash = window.location.hash
  const idx = hash.indexOf(HASH_KEY)
  if (idx >= 0) {
    const fromLink = decodePlan(hash.slice(idx + HASH_KEY.length), TEMPLES)
    if (fromLink) return fromLink
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return sanitizeInput(JSON.parse(raw), TEMPLES)
  } catch {
    /* private mode or bad JSON */
  }
  return defaultInput()
}

function asQuota(stop: ItineraryStop, step: ItineraryStop['booking'][number]): UpcomingQuota | null {
  if (!step.opensAt || step.passed) return null
  return {
    kind: 'expected-quota',
    ruleId: step.ruleId,
    templeId: stop.temple.id,
    templeName: stop.temple.shortName,
    title: step.title,
    detail: `For your visit on ${stop.dateLabel}.`,
    officialUrl: stop.temple.officialUrl,
    officialDomain: stop.temple.officialDomain,
    opensAt: step.opensAt,
    opensAtIstLabel: formatIstDateTime(step.opensAt),
    forLabel: stop.dateLabel,
    msUntil: step.opensAt.getTime() - Date.now(),
    source: step.source,
  }
}

const KIND_KEY: Record<TransportKind, DictKey> = {
  rail: 'legKindRail',
  bus: 'legKindBus',
  shrineBus: 'legKindShrineBus',
  helicopter: 'legKindHelicopter',
}

function shortDay(iso: string, locale: Locale): string {
  const { year, month, day } = parseIsoDate(iso)
  return new Intl.DateTimeFormat(intlTag(locale), { timeZone: 'UTC', day: 'numeric', month: 'short', numberingSystem: 'latn' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  )
}

/** How to get to this stop: the official sites only. No times, fares or distances. */
function TripLegCard({ leg, transport, locale, t }: { leg: TripLeg; transport: Transport } & I18nProps) {
  const to = displayTempleName(locale, leg.to).short
  const links = transport === 'road' ? [...leg.links.filter((link) => link.kind !== 'rail'), ...leg.links.filter((link) => link.kind === 'rail')] : leg.links
  return (
    <div className="trip-leg">
      <h4>{leg.from ? t('legTitle', { from: displayTempleName(locale, leg.from).short, to }) : t('legFirstTitle', { to })}</h4>
      {leg.daysAfter !== null ? (
        <p className="muted small">{leg.daysAfter <= 0 ? t('legSameDay') : t('legDaysAfter', { n: leg.daysAfter })}</p>
      ) : null}
      <ul className="trip-leg-links">
        {links.map((link) => (
          <li key={link.id}>
            <span className="trip-leg-kind">{t(KIND_KEY[link.kind])}</span>{' '}
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.name} · {link.domain} ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="muted small">
        {transport === 'flight'
          ? t('travelAirport', { place: templeProse(locale, leg.to, 'nearestAirport') })
          : transport === 'train'
            ? t('travelRail', { place: templeProse(locale, leg.to, 'nearestRail') })
            : t('travelRoad', { place: templeProse(locale, leg.to, 'nearestRail') })}
      </p>
      {leg.busUnconfirmed.length > 0 ? <p className="muted small">{t('legNoBus', { states: leg.busUnconfirmed.join(', ') })}</p> : null}
    </div>
  )
}

function stopCalendarText(stop: ItineraryStop, locale: Locale, t: Translator) {
  return {
    summary: t('pilIcsSummary', { name: displayTempleName(locale, stop.temple).short }),
    description: t('pilIcsDesc', { url: stop.temple.officialUrl }),
  }
}

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="field counter">
      <span>{label}</span>
      <input type="number" inputMode="numeric" min={0} max={20} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  )
}

export function PilgrimagePlanner({ now, locale, t }: { now: Date } & I18nProps) {
  const [input, setInput] = useState<PilgrimageInput>(initialInput)
  const [addId, setAddId] = useState(TEMPLES[0].id)
  const [addDate, setAddDate] = useState('')
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'error'>('idle')
  const [fileState, setFileState] = useState<'idle' | 'saved' | 'opened' | 'bad'>('idle')
  const fileInput = useRef<HTMLInputElement>(null)
  const minDate = todayIso(now)
  const dayKey = minDate

  useEffect(() => {
    if (window.location.hash.includes(HASH_KEY)) {
      document.getElementById('pilgrimage')?.scrollIntoView({ block: 'start' })
    }
  }, [])

  // A temple sheet can add a stop while this planner is open; pick it up.
  useEffect(() => {
    const reload = () => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (raw) setInput(sanitizeInput(JSON.parse(raw), TEMPLES))
      } catch {
        /* private mode or bad JSON */
      }
    }
    window.addEventListener(TRIP_CHANGED_EVENT, reload)
    return () => window.removeEventListener(TRIP_CHANGED_EVENT, reload)
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(input))
    } catch {
      /* private mode */
    }
  }, [input])

  // Recompute once a day is enough: booking dates are day-level.
  const itinerary = useMemo(() => buildItinerary(input, TEMPLES, new Date(`${dayKey}T00:00:00+05:30`)), [input, dayKey])

  const update = (patch: Partial<PilgrimageInput>) => setInput((value) => sanitizeInput({ ...value, ...patch }, TEMPLES))
  const legs = useMemo(() => tripLegs(input.stops, TEMPLES), [input.stops])

  const flash = (state: 'saved' | 'opened' | 'bad') => {
    setFileState(state)
    window.setTimeout(() => setFileState('idle'), 4000)
  }

  const calendarFor = (stops: ItineraryStop[], name: string) => {
    const content = buildTripIcs(stops.map((stop) => ({ temple: stop.temple, date: stop.date, text: stopCalendarText(stop, locale, t) })))
    downloadFile(content, name, 'text/calendar;charset=utf-8')
  }

  const savePlanFile = () => {
    downloadFile(exportPlanFile(input), `darshanslot-trip-${minDate}.json`, 'application/json')
    flash('saved')
  }

  const openPlanFile = async (file: File | undefined) => {
    if (!file) return
    if (file.size > 64 * 1024) return flash('bad')
    const plan = importPlanFile(await file.text(), TEMPLES)
    if (!plan) return flash('bad')
    setInput(plan)
    flash('opened')
  }

  const addStop = () => {
    if (!addDate || input.stops.length >= MAX_STOPS) return
    update({ stops: [...input.stops, { templeId: addId, date: addDate }] })
    setAddDate('')
  }

  const share = async () => {
    const url = `${SITE_URL}/#/yatra?${HASH_KEY}${encodePlan(input)}`
    try {
      if (navigator.share) {
        await navigator.share({ title: t('pilShareTitle'), url })
        return
      }
      await navigator.clipboard.writeText(url)
      setShareState('copied')
    } catch {
      setShareState('error')
    }
    window.setTimeout(() => setShareState('idle'), 3000)
  }

  const print = () => {
    document.documentElement.classList.add('print-plan')
    const done = () => {
      document.documentElement.classList.remove('print-plan')
      window.removeEventListener('afterprint', done)
    }
    window.addEventListener('afterprint', done)
    window.print()
  }

  return (
    <section className="panel tool-panel" id="pilgrimage" aria-labelledby="pilgrimage-title">
      <p className="brand-kicker">{t('pilKicker', { n: MAX_STOPS })}</p>
      <h2 className="section-title compact" id="pilgrimage-title">
        {t('pilTitle')}
      </h2>
      <p className="muted">{t('pilIntro')}</p>
      <p className="muted small">{t('pilDeviceNote')}</p>
      {locale !== 'en' ? <p className="muted">{t('detailsEnglishNote')}</p> : null}

      <CircuitCards input={input} minDate={minDate} now={new Date(`${dayKey}T00:00:00+05:30`)} onUse={(stops) => update({ stops })} locale={locale} t={t} />

      <fieldset className="planner-form">
        <legend className="sr-only">{t('pilAddLegend')}</legend>
        <label className="field">
          <span>{t('calTemple')}</span>
          <select value={addId} onChange={(event) => setAddId(event.target.value)}>
            {TEMPLES.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {displayTempleName(locale, temple).short} — {displayTempleName(locale, temple).place}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t('pilVisitDate')}</span>
          <input type="date" min={minDate} value={addDate} onChange={(event) => setAddDate(event.target.value)} />
        </label>
        <button className="btn" type="button" onClick={addStop} disabled={!addDate || input.stops.length >= MAX_STOPS}>
          {t('pilAdd')}
        </button>
      </fieldset>
      {input.stops.length >= MAX_STOPS ? <p className="muted small">{t('pilMaxNote', { n: MAX_STOPS })}</p> : null}

      <fieldset className="planner-form">
        <legend className="sr-only">{t('pilTravellersLegend')}</legend>
        <Counter label={t('pilAdults')} value={input.adults} onChange={(adults) => update({ adults })} />
        <Counter label={t('pilChildren')} value={input.children} onChange={(children) => update({ children })} />
        <Counter label={t('pilSeniors')} value={input.seniors} onChange={(seniors) => update({ seniors })} />
        <label className="field">
          <span>{t('pilTravelBy')}</span>
          <select value={input.transport} onChange={(event) => update({ transport: event.target.value as Transport })}>
            <option value="train">{t('pilTrain')}</option>
            <option value="flight">{t('pilFlight')}</option>
            <option value="road">{t('pilRoad')}</option>
          </select>
        </label>
        <label className="check-inline">
          <input type="checkbox" checked={input.needsStay} onChange={(event) => update({ needsStay: event.target.checked })} /> {t('pilNeedStay')}
        </label>
        <label className="check-inline">
          <input type="checkbox" checked={input.accessibility} onChange={(event) => update({ accessibility: event.target.checked })} />{' '}
          {t('pilAccessibility')}
        </label>
      </fieldset>

      <p className="row no-print">
        <button className="btn secondary small-btn" type="button" onClick={() => fileInput.current?.click()}>
          {t('pilImport')}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label={t('pilImport')}
          onChange={(event) => {
            void openPlanFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        {itinerary.length === 0 && fileState !== 'idle' ? (
          <span role="status" className="muted">
            {fileState === 'opened' ? t('pilImported') : fileState === 'bad' ? t('pilImportBad') : ''}
          </span>
        ) : null}
      </p>

      {itinerary.length === 0 ? (
        <p className="note empty">{t('pilEmpty')}</p>
      ) : (
        <div className="itinerary" id="itinerary">
          <h3 className="print-only">{t('pilPrintTitle')}</h3>
          <p className="muted small">{t('legNote')}</p>
          {itinerary.map((stop, index) => (
            <article className="itinerary-stop" key={`${stop.temple.id}-${stop.date}-${index}`}>
              {legs[index] ? <TripLegCard leg={legs[index]} transport={input.transport} locale={locale} t={t} /> : null}
              <div className="row spread">
                <h3>
                  {index + 1}. {displayTempleName(locale, stop.temple).short} ·{' '}
                  {dateFormat(intlTag(locale), {
                    timeZone: 'UTC',
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    numberingSystem: 'latn',
                  }).format(new Date(`${stop.date}T00:00:00Z`))}
                </h3>
                <span className="row trip-stop-actions no-print">
                <button
                  className="btn secondary small-btn"
                  type="button"
                  disabled={index === 0}
                  aria-label={t('pilMoveUpAria', { name: displayTempleName(locale, stop.temple).short })}
                  onClick={() => update({ stops: moveStop(input.stops, index, -1) })}
                >
                  ↑
                </button>
                <button
                  className="btn secondary small-btn"
                  type="button"
                  disabled={index === itinerary.length - 1}
                  aria-label={t('pilMoveDownAria', { name: displayTempleName(locale, stop.temple).short })}
                  onClick={() => update({ stops: moveStop(input.stops, index, 1) })}
                >
                  ↓
                </button>
                <button
                  className="btn secondary small-btn"
                  type="button"
                  aria-label={t('pilRemoveAria', { name: displayTempleName(locale, stop.temple).short, date: stop.dateLabel })}
                  onClick={() =>
                    update({ stops: input.stops.filter((item) => !(item.templeId === stop.temple.id && item.date === stop.date)) })
                  }
                >
                  {t('pilRemove')}
                </button>
                </span>
              </div>
              <p className="muted">
                {t('pilCrowd', { level: crowdLabelText(t, stop.crowd.level) })}
                {stop.crowd.reasons.length > 0 ? ` (${localizeReasons(locale, stop.crowd.reasons).join('; ')})` : ''}. {t('pilCrowdNote')}
              </p>
              {festivalsNear(stop.temple.id, stop.date).map(({ festival, onDay }) => {
                const source = FESTIVAL_SOURCES[festival.sourceId]
                const dates = festival.end && festival.end !== festival.start ? `${shortDay(festival.start, locale)} – ${shortDay(festival.end, locale)}` : shortDay(festival.start, locale)
                return (
                  <p className="trip-fest" key={festival.id}>
                    {t(onDay ? 'pilFestOn' : 'pilFestNear', { name: t(`festName_${festival.id}` as DictKey), dates })}{' '}
                    <TrustBadge
                      trust={trustFromSourceKind(festival.trust === 'confirmed' ? 'official-notice' : festival.trust === 'reported' ? 'news-report' : 'past-official-notices')}
                      t={t}
                      quiet
                    />{' '}
                    <a href={source.url} target="_blank" rel="noopener noreferrer">
                      {t('sourceLink')} ↗
                    </a>
                  </p>
                )
              })}
              <h4>{t('pilWhenBook')}</h4>
              <ul className="booking-steps">
                {stop.booking.map((step) => {
                  const quota = asQuota(stop, step)
                  return (
                    <li key={step.ruleId}>
                      <strong>{quotaTitle(locale, step.ruleId) ?? step.title}</strong>{' '}
                      <TrustBadge trust={step.trust} t={t} />
                      {locale !== 'en' ? <small className="orig-name">{step.title}</small> : null}
                      <br />
                      {step.opensKind === 'awaiting'
                        ? t('bookAwaiting')
                        : step.opensKind === 'daily'
                          ? t('bookDaily', { time: step.dailyTime ?? '' })
                          : step.opensAt
                            ? t(step.passed ? (step.opensKind === 'monthly' ? 'bookOpened' : 'bookOpenedFixed') : step.opensKind === 'monthly' ? 'bookTrustOpens' : 'bookTrustFixed', {
                                trust: trustLabel(t, step.trust.kind),
                                date: formatIstDateTime(step.opensAt, intlTag(locale)),
                                label: localizeForLabel(locale, step.forLabel ?? ''),
                              })
                            : step.opensLabel}
                      {quota ? (
                        <>
                          {' '}
                          <button className="btn secondary small-btn no-print" type="button" onClick={() => downloadQuotaIcs(quota, locale)}>
                            {t('pilReminderIcs')}
                          </button>
                        </>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              <p>
                {stop.temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : <a href={stop.temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  {t('pilBookOnly', { domain: stop.temple.officialDomain })}
                </a>}{' '}
                <button className="btn secondary small-btn no-print" type="button" onClick={() => calendarFor([stop], `darshanslot-visit-${stop.temple.id}-${stop.date}.ics`)}>
                  {t('pilStopIcs')}
                </button>
              </p>
              <h4>{t('pilCarry')}</h4>
              <ul>
                <li>
                  {input.adults + input.seniors > 0 ? `${input.adults + input.seniors} × ` : ''}
                  {templeProse(locale, stop.temple, 'idProof')}
                </li>
                {input.children > 0 ? (
                  <li>{stop.temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('docChildren', { n: input.children, domain: stop.temple.officialDomain })}</li>
                ) : null}
                <li>{t('docConfirmation')}</li>
              </ul>
              <h4>{t('pilTravelNotes')}</h4>
              <ul>
                <li>{t('noteDress', { text: templeProse(locale, stop.temple, 'dressCode') })}</li>
                <li>{t('noteLocker', { text: templeProse(locale, stop.temple, 'lockerRules') })}</li>
                {input.seniors > 0 ? (
                  <li>
                    {(() => {
                      const rule = stop.temple.quotas.find((q) => /senior|differently abled/i.test(q.title))
                      return rule
                        ? t('noteSeniorRule', { title: quotaTitle(locale, rule.id) ?? rule.title })
                        : stop.temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('noteSeniorNone', { domain: stop.temple.officialDomain })
                    })()}
                  </li>
                ) : null}
                {input.accessibility ? <li>{stop.temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('noteAccessibility', { domain: stop.temple.officialDomain })}</li> : null}
                {input.needsStay ? (
                  <li>
                    {(() => {
                      const rule = stop.temple.quotas.find((q) => /room|accommodation|sarai|stay/i.test(q.title))
                      return rule
                        ? t('noteStayRule', {
                            title: quotaTitle(locale, rule.id) ?? rule.title,
                            domain: stop.temple.officialDomain,
                          })
                        : t('noteStayNone')
                    })()}
                  </li>
                ) : null}
              </ul>
            </article>
          ))}
          <div className="row no-print">
            <button className="btn saffron" type="button" onClick={share}>
              {t('pilShare')}
            </button>
            <button className="btn secondary" type="button" onClick={() => calendarFor(itinerary, `darshanslot-trip-${minDate}.ics`)}>
              {t('pilTripIcs')}
            </button>
            <button className="btn secondary" type="button" onClick={print}>
              {t('pilPrint')}
            </button>
            <button className="btn secondary" type="button" onClick={savePlanFile}>
              {t('pilExport')}
            </button>
            <button className="btn secondary" type="button" onClick={() => update({ stops: [] })}>
              {t('pilClear')}
            </button>
            <span role="status" className="muted">
              {shareState === 'copied'
                ? t('pilShareCopied')
                : shareState === 'error'
                  ? t('pilShareError')
                  : fileState === 'saved'
                    ? t('pilExported')
                    : fileState === 'opened'
                      ? t('pilImported')
                      : fileState === 'bad'
                        ? t('pilImportBad')
                        : ''}
            </span>
          </div>
          <p className="muted small">{t('pilFootnote')}</p>
        </div>
      )}
    </section>
  )
}
