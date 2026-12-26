import { useEffect, useMemo, useState } from 'react'
import { TEMPLES } from '../data/temples'
import { CROWD_LABEL } from '../lib/crowd'
import { downloadQuotaIcs } from '../lib/ics'
import { formatIstDateTime } from '../lib/ist'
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

export function PilgrimagePlanner({ now }: { now: Date }) {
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
        await navigator.share({ title: 'My pilgrimage plan · Darshan Slot', url })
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
      <p className="brand-kicker">Up to {MAX_STOPS} temples · no login</p>
      <h2 className="section-title compact" id="pilgrimage-title">
        Pilgrimage planner
      </h2>
      <p className="muted">
        Add temples and visit dates. You get when to book, what to carry and what to check, from the same reviewed data. Saved on this
        device only.
      </p>

      <fieldset className="planner-form">
        <legend className="sr-only">Add a temple visit</legend>
        <label className="field">
          <span>Temple</span>
          <select value={addId} onChange={(event) => setAddId(event.target.value)}>
            {TEMPLES.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {temple.shortName} — {temple.city}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Visit date</span>
          <input type="date" min={minDate} value={addDate} onChange={(event) => setAddDate(event.target.value)} />
        </label>
        <button className="btn" type="button" onClick={addStop} disabled={!addDate || input.stops.length >= MAX_STOPS}>
          Add to plan
        </button>
      </fieldset>
      {input.stops.length >= MAX_STOPS ? <p className="muted small">Plans hold up to {MAX_STOPS} temples.</p> : null}

      <fieldset className="planner-form">
        <legend className="sr-only">Travellers and needs</legend>
        <Counter label="Adults" value={input.adults} onChange={(adults) => update({ adults })} />
        <Counter label="Children" value={input.children} onChange={(children) => update({ children })} />
        <Counter label="Senior citizens" value={input.seniors} onChange={(seniors) => update({ seniors })} />
        <label className="field">
          <span>Travel by</span>
          <select value={input.transport} onChange={(event) => update({ transport: event.target.value as Transport })}>
            <option value="train">Train</option>
            <option value="flight">Flight</option>
            <option value="road">Road</option>
          </select>
        </label>
        <label className="check-inline">
          <input type="checkbox" checked={input.needsStay} onChange={(event) => update({ needsStay: event.target.checked })} /> Need a stay
        </label>
        <label className="check-inline">
          <input type="checkbox" checked={input.accessibility} onChange={(event) => update({ accessibility: event.target.checked })} />{' '}
          Wheelchair or limited walking
        </label>
      </fieldset>

      {itinerary.length === 0 ? (
        <p className="note empty">No temples in your plan yet. Pick a temple and a date above.</p>
      ) : (
        <div className="itinerary" id="itinerary">
          <h3 className="print-only">Darshan Slot pilgrimage plan</h3>
          {itinerary.map((stop, index) => (
            <article className="itinerary-stop" key={`${stop.temple.id}-${stop.date}-${index}`}>
              <div className="row spread">
                <h3>
                  {index + 1}. {stop.temple.shortName} · {stop.dateLabel}
                </h3>
                <button
                  className="btn secondary small-btn no-print"
                  type="button"
                  aria-label={`Remove ${stop.temple.shortName} on ${stop.dateLabel}`}
                  onClick={() =>
                    update({ stops: input.stops.filter((item) => !(item.templeId === stop.temple.id && item.date === stop.date)) })
                  }
                >
                  Remove
                </button>
              </div>
              <p className="muted">
                Crowd estimate: {CROWD_LABEL[stop.crowd.level]}
                {stop.crowd.reasons.length > 0 ? ` (${stop.crowd.reasons.join('; ')})` : ''}. Rule-of-thumb from weekends and
                festival dates, not live data.
              </p>
              <h4>When to book</h4>
              <ul className="booking-steps">
                {stop.booking.map((step) => {
                  const quota = asQuota(stop, step)
                  return (
                    <li key={step.ruleId}>
                      <strong>{step.title}</strong> <TrustBadge trust={step.trust} />
                      <br />
                      {step.opensLabel}
                      {quota ? (
                        <>
                          {' '}
                          <button className="btn secondary small-btn no-print" type="button" onClick={() => downloadQuotaIcs(quota)}>
                            Reminder (.ics)
                          </button>
                        </>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              <p>
                <a href={stop.temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  Book only on {stop.temple.officialDomain} ↗
                </a>
              </p>
              <h4>Carry</h4>
              <ul>
                {stop.documents.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <h4>Travel and notes</h4>
              <ul>
                <li>{stop.travel}</li>
                {stop.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </article>
          ))}
          <div className="row no-print">
            <button className="btn saffron" type="button" onClick={share}>
              Share plan link
            </button>
            <button className="btn secondary" type="button" onClick={print}>
              Print plan
            </button>
            <button className="btn secondary" type="button" onClick={() => update({ stops: [] })}>
              Clear plan
            </button>
            <span role="status" className="muted">
              {shareState === 'copied' ? 'Link copied.' : shareState === 'error' ? 'Could not share. Copy the address bar instead.' : ''}
            </span>
          </div>
          <p className="muted small">
            Built from Darshan Slot’s reviewed data. Booking dates marked Expected or Reported can change; the official portal is the final
            authority.
          </p>
        </div>
      )}
    </section>
  )
}
