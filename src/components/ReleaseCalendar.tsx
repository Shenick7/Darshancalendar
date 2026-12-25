import { useMemo, useState } from 'react'
import { TEMPLES } from '../data/temples'
import { downloadQuotaIcs, downloadQuotaBundleIcs } from '../lib/ics'
import { addIstMonths, formatCountdown, formatIstMonthYear, formatIstTime, getIstParts, monthName, parseIsoDate } from '../lib/ist'
import {
  awaitingAnnouncements,
  groupByIstDate,
  istDayStart,
  istIsoDate,
  monthGrid,
  monthRange,
  releasesBetween,
  type ReleaseEvent,
} from '../lib/releases'
import { RELEASE_STATE_LABEL, type TrustKind } from '../lib/trust'
import { TrustBadge } from './TrustBadge'

type View = 'upcoming' | 'week' | 'month'
type TrustFilter = 'all' | TrustKind

const DAY_MS = 24 * 60 * 60 * 1000
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const TEMPLES_WITH_DATES = TEMPLES.filter((temple) => temple.quotas.some((rule) => rule.status === 'expected'))

function dayHeading(iso: string): string {
  const { year, month, day } = parseIsoDate(iso)
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
  return `${weekday}, ${day} ${monthName(month)} ${year}`
}

function EventRow({ event, now, onOpenTemple }: { event: ReleaseEvent; now: Date; onOpenTemple: (id: string) => void }) {
  const msLeft = event.opensAt.getTime() - now.getTime()
  return (
    <li className="release-row">
      <div className="release-time">
        <strong>{formatIstTime(event.opensAt)}</strong>
        <span className="muted">IST</span>
      </div>
      <div className="release-body">
        <p className="release-title">
          <strong>{event.templeName}</strong> — {event.title}
        </p>
        <p className="muted">
          For {event.forLabel} · {RELEASE_STATE_LABEL[event.state]}
          {msLeft > 0 ? ` · ${formatCountdown(msLeft)}` : ''}
        </p>
        <div className="row">
          <TrustBadge trust={event.trust} />
        </div>
        {event.source ? <p className="source">Source: {event.source}</p> : null}
        <div className="row">
          {msLeft > 0 ? (
            <button className="btn secondary small-btn" type="button" onClick={() => downloadQuotaIcs(event)}>
              Add reminder (.ics)
            </button>
          ) : null}
          <a className="btn secondary small-btn" href={event.officialUrl} target="_blank" rel="noopener noreferrer">
            Official portal ↗
          </a>
          <button className="btn secondary small-btn" type="button" onClick={() => onOpenTemple(event.templeId)}>
            Temple details
          </button>
        </div>
      </div>
    </li>
  )
}

export function ReleaseCalendar({ now, onOpenTemple }: { now: Date; onOpenTemple: (id: string) => void }) {
  const today = getIstParts(now)
  const [view, setView] = useState<View>('upcoming')
  const [templeId, setTempleId] = useState('all')
  const [trustFilter, setTrustFilter] = useState<TrustFilter>('all')
  const [cursor, setCursor] = useState({ year: today.year, month: today.month })
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  // Recompute on the minute, not every clock tick.
  const minuteKey = Math.floor(now.getTime() / 60000)

  const range = useMemo(() => {
    const start = istDayStart(new Date(minuteKey * 60000))
    if (view === 'week') return { from: start, to: new Date(start.getTime() + 7 * DAY_MS) }
    if (view === 'month') return monthRange(cursor.year, cursor.month)
    return { from: new Date(start.getTime() - DAY_MS), to: new Date(start.getTime() + 62 * DAY_MS) }
  }, [view, cursor, minuteKey])

  const events = useMemo(() => {
    const list = releasesBetween(TEMPLES, range.from, range.to, new Date(minuteKey * 60000))
    return list.filter(
      (event) =>
        (templeId === 'all' || event.templeId === templeId) &&
        (trustFilter === 'all' || event.trust.kind === trustFilter) &&
        (view === 'month' || event.state !== 'past'),
    )
  }, [range, templeId, trustFilter, view, minuteKey])

  const groups = groupByIstDate(events)
  const countByDate = new Map(groups.map((group) => [group.date, group.events.length]))
  const shownGroups = view === 'month' && selectedDate ? groups.filter((group) => group.date === selectedDate) : groups
  const futureEvents = events.filter((event) => event.opensAt.getTime() > now.getTime())
  const awaiting = awaitingAnnouncements(templeId === 'all' ? TEMPLES : TEMPLES.filter((temple) => temple.id === templeId))
  const todayIso = istIsoDate(now)

  const moveMonth = (delta: number) => {
    setCursor((value) => addIstMonths(value.year, value.month, delta))
    setSelectedDate(null)
  }

  return (
    <section className="panel tool-panel" id="calendar" aria-labelledby="calendar-title">
      <p className="brand-kicker">All temples · IST</p>
      <h2 className="section-title compact" id="calendar-title">
        Quota release calendar
      </h2>
      <p className="muted">
        Every dated opening we can stand behind, with what each date rests on. Undated quotas are listed as awaiting an official
        announcement — we never guess.
      </p>

      <div className="calendar-controls">
        <div className="pills" role="group" aria-label="Calendar view">
          {(
            [
              ['upcoming', 'Upcoming'],
              ['week', 'Next 7 days'],
              ['month', 'Month'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`pill${view === key ? ' active' : ''}`}
              aria-pressed={view === key}
              onClick={() => {
                setView(key)
                setSelectedDate(null)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="field">
          <span>Temple</span>
          <select value={templeId} onChange={(event) => setTempleId(event.target.value)}>
            <option value="all">All temples</option>
            {TEMPLES_WITH_DATES.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {temple.shortName}
              </option>
            ))}
            <optgroup label="Awaiting official dates">
              {TEMPLES.filter((temple) => !TEMPLES_WITH_DATES.includes(temple)).map((temple) => (
                <option key={temple.id} value={temple.id}>
                  {temple.shortName}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="field">
          <span>Status</span>
          <select value={trustFilter} onChange={(event) => setTrustFilter(event.target.value as TrustFilter)}>
            <option value="all">All statuses</option>
            <option value="confirmed">Confirmed by the trust</option>
            <option value="expected">Expected (past notices)</option>
            <option value="reported">Reported by press</option>
          </select>
        </label>
      </div>

      {view === 'month' ? (
        <div className="month-view">
          <div className="month-nav">
            <button className="btn secondary small-btn" type="button" onClick={() => moveMonth(-1)}>
              <span aria-hidden="true">‹</span> Previous month
            </button>
            <strong aria-live="polite">{formatIstMonthYear(cursor.year, cursor.month)}</strong>
            <button className="btn secondary small-btn" type="button" onClick={() => moveMonth(1)}>
              Next month <span aria-hidden="true">›</span>
            </button>
          </div>
          <table className="month-grid">
            <caption className="sr-only">
              Quota releases in {formatIstMonthYear(cursor.year, cursor.month)}. Choose a day to see its releases.
            </caption>
            <thead>
              <tr>
                {WEEKDAYS.map((day) => (
                  <th key={day} scope="col">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthGrid(cursor.year, cursor.month).map((week, index) => (
                <tr key={index}>
                  {week.map((cell, cellIndex) => {
                    if (!cell) return <td key={cellIndex} />
                    const count = countByDate.get(cell.date) ?? 0
                    const isToday = cell.date === todayIso
                    const isSelected = selectedDate === cell.date
                    return (
                      <td key={cell.date}>
                        {count > 0 ? (
                          <button
                            type="button"
                            className={`day-btn has-events${isSelected ? ' selected' : ''}${isToday ? ' today' : ''}`}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedDate(isSelected ? null : cell.date)}
                          >
                            <span>{cell.day}</span>
                            <span className="day-count" aria-hidden="true">
                              {count}×
                            </span>
                            <span className="sr-only">
                              {` ${dayHeading(cell.date)}: ${count} release${count > 1 ? 's' : ''}${isToday ? ', today' : ''}`}
                            </span>
                          </button>
                        ) : (
                          <span className={`day-plain${isToday ? ' today' : ''}`} aria-label={isToday ? `${cell.day}, today` : undefined}>
                            {cell.day}
                          </span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">
            {selectedDate ? `Showing ${dayHeading(selectedDate)}.` : 'Showing the whole month.'} A number marks how many releases open that day.
          </p>
        </div>
      ) : null}

      {shownGroups.length > 0 ? (
        <div className="release-groups">
          {shownGroups.map((group) => (
            <div key={group.date} className="release-day">
              <h3>
                {dayHeading(group.date)}
                {group.date === todayIso ? ' · Today' : ''}
              </h3>
              <ul className="release-list">
                {group.events.map((event) => (
                  <EventRow key={`${event.ruleId}-${event.istDate}`} event={event} now={now} onOpenTemple={onOpenTemple} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="note empty">
          {templeId !== 'all' && !TEMPLES_WITH_DATES.some((temple) => temple.id === templeId)
            ? 'Awaiting official announcement. This temple has not published a dated release we can stand behind.'
            : 'No dated releases in this range. Try another view or month.'}
        </p>
      )}

      {futureEvents.length > 1 ? (
        <button className="btn saffron" type="button" onClick={() => downloadQuotaBundleIcs(futureEvents, 'darshanslot-calendar')}>
          Download {futureEvents.length} reminders (.ics)
        </button>
      ) : null}

      {awaiting.length > 0 ? (
        <details className="awaiting">
          <summary>
            <span aria-hidden="true">…</span> Awaiting official announcement ({awaiting.length})
          </summary>
          <ul>
            {awaiting.map((item) => (
              <li key={item.ruleId}>
                <strong>{item.temple.shortName}:</strong> {item.title}.{' '}
                <a href={item.temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  Check {item.temple.officialDomain} ↗
                </a>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <p className="muted small">
        Dates follow each trust’s published notices or recent pattern. The official portal is the final authority.
      </p>
    </section>
  )
}
