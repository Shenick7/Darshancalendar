import { useMemo, useState } from 'react'
import { TEMPLES, getTemple } from '../data/temples'
import {
  countdownLabelsFor,
  displayTempleName,
  intlTag,
  localizeForLabel,
  localizeSource,
  quotaTitle,
  type I18nProps,
} from '../i18n'
import { downloadQuotaIcs, downloadQuotaBundleIcs } from '../lib/ics'
import { addIstMonths, formatCountdown, formatIstMonthYear, formatIstTime, getIstParts, parseIsoDate } from '../lib/ist'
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
import type { TrustKind } from '../lib/trust'
import { TrustBadge } from './TrustBadge'
import { SourceLink } from './SourceLink'

type View = 'upcoming' | 'week' | 'month'
type TrustFilter = 'all' | TrustKind

const DAY_MS = 24 * 60 * 60 * 1000
const TEMPLES_WITH_DATES = TEMPLES.filter((temple) => temple.quotas.some((rule) => rule.status === 'expected'))

function dayHeading(iso: string, localeTag: string): string {
  const { year, month, day } = parseIsoDate(iso)
  return new Intl.DateTimeFormat(localeTag, {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    numberingSystem: 'latn',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

function weekdayLabels(localeTag: string): string[] {
  const fmt = new Intl.DateTimeFormat(localeTag, { weekday: 'short', timeZone: 'UTC' })
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2023, 0, 1 + i))))
}

function EventRow({ event, now, onOpenTemple, locale, t }: { event: ReleaseEvent; now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const msLeft = event.opensAt.getTime() - now.getTime()
  const temple = getTemple(event.templeId)
  const nativeName = temple ? displayTempleName(locale, temple).short : event.templeName
  const nativeTitle = quotaTitle(locale, event.ruleId) ?? event.title
  const stateLabel =
    event.state === 'upcoming'
      ? t('stateUpcoming')
      : event.state === 'soon'
        ? t('within48')
        : event.state === 'opened'
          ? t('stateOpened')
          : t('stateClosed')
  return (
    <li className="release-row">
      <div className="release-time">
        <strong>{formatIstTime(event.opensAt, intlTag(locale))}</strong>
        <span className="muted">IST</span>
      </div>
      <div className="release-body">
        <p className="release-title">
          <strong>{nativeName}</strong> — {nativeTitle}
        </p>
        {locale !== 'en' ? (
          <small className="orig-name">
            {event.templeName} — {event.title}
          </small>
        ) : null}
        <p className="muted">
          {t('calForState', { label: localizeForLabel(locale, event.forLabel), state: stateLabel })}
          {msLeft > 0 ? ` · ${event.trust.kind === 'confirmed' ? formatCountdown(msLeft, countdownLabelsFor(t)) : t('dateNotConfirmed')}` : ''}
        </p>
        <div className="row">
          <TrustBadge trust={event.trust} t={t} />
        </div>
        {event.source ? (
          <p className="source">
            {t('calSource', { source: localizeSource(locale, event.source) })}
            <SourceLink url={event.sourceUrl} t={t} />
          </p>
        ) : null}
        <div className="row">
          {msLeft > 0 ? (
            <button className="btn secondary small-btn" type="button" onClick={() => downloadQuotaIcs(event, locale)}>
              {t('calAddReminder')}
            </button>
          ) : null}
          <a className="btn secondary small-btn" href={event.officialUrl} target="_blank" rel="noopener noreferrer">
            {t('officialPortal')} ↗
          </a>
          <button className="btn secondary small-btn" type="button" onClick={() => onOpenTemple(event.templeId)}>
            {t('calTempleDetails')}
          </button>
        </div>
      </div>
    </li>
  )
}

export function ReleaseCalendar({ now, onOpenTemple, locale, t }: { now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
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
      <p className="brand-kicker">{t('calKicker')}</p>
      <h2 className="section-title compact" id="calendar-title">
        {t('calTitle')}
      </h2>
      <p className="muted">{t('calIntro')}</p>

      <div className="calendar-controls">
        <div className="pills" role="group" aria-label={t('calViewAria')}>
          {(
            [
              ['upcoming', t('calUpcoming')],
              ['week', t('calWeek')],
              ['month', t('calMonth')],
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
          <span>{t('calTemple')}</span>
          <select value={templeId} onChange={(event) => setTempleId(event.target.value)}>
            <option value="all">{t('calAllTemples')}</option>
            {TEMPLES_WITH_DATES.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {displayTempleName(locale, temple).short}
              </option>
            ))}
            <optgroup label={t('calAwaitingGroup')}>
              {TEMPLES.filter((temple) => !TEMPLES_WITH_DATES.includes(temple)).map((temple) => (
                <option key={temple.id} value={temple.id}>
                  {temple.shortName}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="field">
          <span>{t('calStatus')}</span>
          <select value={trustFilter} onChange={(event) => setTrustFilter(event.target.value as TrustFilter)}>
            <option value="all">{t('calAllStatuses')}</option>
            <option value="confirmed">{t('calStatusConfirmed')}</option>
            <option value="expected">{t('calStatusExpected')}</option>
            <option value="reported">{t('calStatusReported')}</option>
          </select>
        </label>
      </div>

      {view === 'month' ? (
        <div className="month-view">
          <div className="month-nav">
            <button className="btn secondary small-btn" type="button" onClick={() => moveMonth(-1)}>
              <span aria-hidden="true">‹</span> {t('calPrevMonth')}
            </button>
            <strong aria-live="polite">{formatIstMonthYear(cursor.year, cursor.month, intlTag(locale))}</strong>
            <button className="btn secondary small-btn" type="button" onClick={() => moveMonth(1)}>
              {t('calNextMonth')} <span aria-hidden="true">›</span>
            </button>
          </div>
          <table className="month-grid">
            <caption className="sr-only">{t('calCaption', { month: formatIstMonthYear(cursor.year, cursor.month, intlTag(locale)) })}</caption>
            <thead>
              <tr>
                {weekdayLabels(intlTag(locale)).map((day) => (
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
                              {' ' +
                                (count > 1
                                  ? t('calDayAriaMany', { date: dayHeading(cell.date, intlTag(locale)), n: count })
                                  : t('calDayAriaOne', { date: dayHeading(cell.date, intlTag(locale)) })) +
                                (isToday ? t('calTodaySuffix') : '')}
                            </span>
                          </button>
                        ) : (
                          <span className={`day-plain${isToday ? ' today' : ''}`} aria-label={isToday ? t('calTodayAria', { day: cell.day }) : undefined}>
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
            {selectedDate ? t('calShowingDay', { date: dayHeading(selectedDate, intlTag(locale)) }) : t('calShowingMonth')}{' '}
            {t('calCountNote')}
          </p>
        </div>
      ) : null}

      {shownGroups.length > 0 ? (
        <div className="release-groups">
          {shownGroups.map((group) => (
            <div key={group.date} className="release-day">
              <h3>
                {dayHeading(group.date, intlTag(locale))}
                {group.date === todayIso ? ` · ${t('calToday')}` : ''}
              </h3>
              <ul className="release-list">
                {group.events.map((event) => (
                  <EventRow key={`${event.ruleId}-${event.istDate}`} event={event} now={now} onOpenTemple={onOpenTemple} locale={locale} t={t} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="note empty">
          {templeId !== 'all' && !TEMPLES_WITH_DATES.some((temple) => temple.id === templeId)
            ? t('calEmptyAwaiting')
            : t('calEmptyRange')}
        </p>
      )}

      {futureEvents.length > 1 ? (
        <button className="btn saffron" type="button" onClick={() => downloadQuotaBundleIcs(futureEvents, 'darshanslot-calendar', locale)}>
          {t('calDownloadReminders', { n: futureEvents.length })}
        </button>
      ) : null}

      {awaiting.length > 0 ? (
        <details className="awaiting">
          <summary>
            <span aria-hidden="true">…</span> {t('calAwaitingSummary', { n: awaiting.length })}
          </summary>
          <ul>
            {awaiting.map((item) => (
              <li key={item.ruleId}>
                <strong>{displayTempleName(locale, item.temple).short}:</strong> {quotaTitle(locale, item.ruleId) ?? item.title}.{' '}
                <a href={item.temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  {t('calCheckDomain', { domain: item.temple.officialDomain })}
                </a>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <p className="muted small">{t('calFootnote')}</p>
    </section>
  )
}
