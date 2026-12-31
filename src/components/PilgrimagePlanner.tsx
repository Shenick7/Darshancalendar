import { useEffect, useMemo, useState } from 'react'
import { TEMPLES } from '../data/temples'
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
  type I18nProps,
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

const STORAGE_KEY = 'darshanslot:pilgrimage:v1'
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
  const minDate = todayIso(now)
  const dayKey = minDate

  useEffect(() => {
    if (window.location.hash.startsWith(`#${HASH_KEY}`)) {
      document.getElementById('pilgrimage')?.scrollIntoView({ block: 'start' })
    }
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

  const addStop = () => {
    if (!addDate || input.stops.length >= MAX_STOPS) return
    update({ stops: [...input.stops, { templeId: addId, date: addDate }] })
    setAddDate('')
  }

  const share = async () => {
    const url = `${SITE_URL}/#${HASH_KEY}${encodePlan(input)}`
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

      {itinerary.length === 0 ? (
        <p className="note empty">{t('pilEmpty')}</p>
      ) : (
        <div className="itinerary" id="itinerary">
          <h3 className="print-only">{t('pilPrintTitle')}</h3>
          {itinerary.map((stop, index) => (
            <article className="itinerary-stop" key={`${stop.temple.id}-${stop.date}-${index}`}>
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
                <button
                  className="btn secondary small-btn no-print"
                  type="button"
                  aria-label={t('pilRemoveAria', { name: displayTempleName(locale, stop.temple).short, date: stop.dateLabel })}
                  onClick={() =>
                    update({ stops: input.stops.filter((item) => !(item.templeId === stop.temple.id && item.date === stop.date)) })
                  }
                >
                  {t('pilRemove')}
                </button>
              </div>
              <p className="muted">
                {t('pilCrowd', { level: crowdLabelText(t, stop.crowd.level) })}
                {stop.crowd.reasons.length > 0 ? ` (${localizeReasons(locale, stop.crowd.reasons).join('; ')})` : ''}. {t('pilCrowdNote')}
              </p>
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
                </a>}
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
                <li>
                  {input.transport === 'flight'
                    ? t('travelAirport', { place: templeProse(locale, stop.temple, 'nearestAirport') })
                    : input.transport === 'train'
                      ? t('travelRail', { place: templeProse(locale, stop.temple, 'nearestRail') })
                      : t('travelRoad', { place: templeProse(locale, stop.temple, 'nearestRail') })}
                </li>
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
            <button className="btn secondary" type="button" onClick={print}>
              {t('pilPrint')}
            </button>
            <button className="btn secondary" type="button" onClick={() => update({ stops: [] })}>
              {t('pilClear')}
            </button>
            <span role="status" className="muted">
              {shareState === 'copied' ? t('pilShareCopied') : shareState === 'error' ? t('pilShareError') : ''}
            </span>
          </div>
          <p className="muted small">{t('pilFootnote')}</p>
        </div>
      )}
    </section>
  )
}
