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
import { downloadQuotaBundleIcs, downloadQuotaIcs, googleCalendarUrl } from '../lib/ics'
import { formatCountdown, formatIstTime, istWallTimeToUtc, parseIsoDate } from '../lib/ist'
import { groupByIstDate, type ReleaseEvent } from '../lib/releases'
import { confirmedByDate, openingWindow, todayIst, windowEnd, windowGrid, type NotAnnounced } from '../lib/openings'
import { TrustBadge } from './TrustBadge'
import { SourceLink } from './SourceLink'
import { dateFormat } from '../lib/dateFormat'

function dayHeading(iso: string, localeTag: string): string {
  const { year, month, day } = parseIsoDate(iso)
  return dateFormat(localeTag, {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    numberingSystem: 'latn',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

function shortDate(iso: string, localeTag: string): string {
  const { year, month, day } = parseIsoDate(iso)
  return dateFormat(localeTag, { timeZone: 'UTC', day: 'numeric', month: 'short', numberingSystem: 'latn' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  )
}

function weekdayLabels(localeTag: string): string[] {
  const fmt = dateFormat(localeTag, { weekday: 'short', timeZone: 'UTC' })
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2023, 0, 1 + i))))
}

function ConfirmedRow({ event, now, onOpenTemple, locale, t }: { event: ReleaseEvent; now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const msLeft = event.opensAt.getTime() - now.getTime()
  const temple = getTemple(event.templeId)
  const nativeName = temple ? displayTempleName(locale, temple).short : event.templeName
  const nativeTitle = quotaTitle(locale, event.ruleId) ?? event.title
  const stateLabel = event.state === 'upcoming' ? t('stateUpcoming') : event.state === 'soon' ? t('within48') : t('stateOpened')
  return (
    <li className="release-row">
      <div className="release-time">
        <strong>{formatIstTime(event.opensAt, intlTag(locale))}</strong>
        <span className="muted">IST</span>
      </div>
      <div className="release-body">
        <p className="release-title">
          <strong>{nativeName}</strong> · {nativeTitle}
        </p>
        {locale !== 'en' ? (
          <small className="orig-name">
            {event.templeName} · {event.title}
          </small>
        ) : null}
        <p className="muted">
          {t('calForState', { label: localizeForLabel(locale, event.forLabel), state: stateLabel })}
          {msLeft > 0 ? ` · ${formatCountdown(msLeft, countdownLabelsFor(t))}` : ''}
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
        <div className="row opening-actions">
          {msLeft > 0 ? (
            <>
              <button className="btn secondary small-btn" type="button" onClick={() => downloadQuotaIcs(event, locale)}>
                {t('ocAddCalendar')}
              </button>
              <a className="btn secondary small-btn" href={googleCalendarUrl(event, locale)} target="_blank" rel="noopener noreferrer">
                {t('ocGoogle')} ↗
              </a>
            </>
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

function groupByTemple(items: NotAnnounced[]): Array<{ temple: NotAnnounced['temple']; items: NotAnnounced[] }> {
  const map = new Map<string, { temple: NotAnnounced['temple']; items: NotAnnounced[] }>()
  for (const item of items) {
    const group = map.get(item.temple.id) ?? { temple: item.temple, items: [] }
    group.items.push(item)
    map.set(item.temple.id, group)
  }
  return [...map.values()]
}

function patternLine(item: NotAnnounced, locale: I18nProps['locale'], t: I18nProps['t']): string | null {
  if (!item.pattern) return null
  const time = formatIstTime(istWallTimeToUtc(2027, 1, 1, item.pattern.hour, item.pattern.minute), intlTag(locale))
  return t('ocPattern', { day: item.pattern.day === 'first' ? 1 : item.pattern.day, time })
}

/**
 * One calendar of every booking opening across temples for the next 30 days.
 * Only openings the temple itself has published are placed on a day; the rest are listed
 * without a date, never estimated.
 */
export function ReleaseCalendar({ now, onOpenTemple, locale, t }: { now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const [templeId, setTempleId] = useState('all')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  // Recompute on the minute, not every clock tick.
  const minuteKey = Math.floor(now.getTime() / 60000)
  const tag = intlTag(locale)

  const win = useMemo(() => {
    const temples = templeId === 'all' ? TEMPLES : TEMPLES.filter((temple) => temple.id === templeId)
    return openingWindow(temples, new Date(minuteKey * 60000))
  }, [templeId, minuteKey])

  const counts = confirmedByDate(win.confirmed)
  const shown = selectedDate ? win.confirmed.filter((event) => event.istDate === selectedDate) : win.confirmed
  const groups = groupByIstDate(shown)
  const futureConfirmed = win.confirmed.filter((event) => event.opensAt.getTime() > now.getTime())
  const today = todayIst(now)
  const start = win.days[0]
  const range = { start: shortDate(start, tag), end: shortDate(windowEnd(win), tag) }

  return (
    <section className="panel tool-panel opening-calendar" id="calendar" aria-labelledby="calendar-title">
      <p className="brand-kicker">{t('ocKicker')}</p>
      <h2 className="section-title compact" id="calendar-title">
        {t('ocTitle')}
      </h2>
      <p className="muted">{t('ocIntro', range)}</p>
      <p><a href="/ttd-alerts/">{t('ttdAlertsHomeLink')}</a></p>

      <ul className="opening-summary" aria-label={t('ocSummaryAria')}>
        <li className="opening-chip confirmed">
          <strong>{win.confirmed.length}</strong> {t('ocChipConfirmed')}
        </li>
        <li className="opening-chip">
          <strong>{win.notAnnounced.length}</strong> {t('ocChipNotAnnounced')}
        </li>
        <li className="opening-chip">
          <strong>{win.noFixedDate.length}</strong> {t('ocChipNoFixed')}
        </li>
      </ul>

      <label className="field opening-filter">
        <span>{t('calTemple')}</span>
        <select
          value={templeId}
          onChange={(event) => {
            setTempleId(event.target.value)
            setSelectedDate(null)
          }}
        >
          <option value="all">{t('calAllTemples')}</option>
          {TEMPLES.map((temple) => (
            <option key={temple.id} value={temple.id}>
              {displayTempleName(locale, temple).short}
            </option>
          ))}
        </select>
      </label>

      <table className="month-grid opening-grid">
        <caption className="opening-caption">{t('ocGridCaption', range)}</caption>
        <thead>
          <tr>
            {weekdayLabels(tag).map((day) => (
              <th key={day} scope="col">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {windowGrid(win.days).map((week, index) => (
            <tr key={index}>
              {week.map((cell) => {
                if (!cell.inWindow) return <td key={cell.date} />
                const count = counts.get(cell.date) ?? 0
                const isToday = cell.date === today
                const label = cell.day === 1 || cell.date === start ? shortDate(cell.date, tag) : String(cell.day)
                if (count === 0) {
                  return (
                    <td key={cell.date}>
                      <span className={`day-plain${isToday ? ' today' : ''}`} aria-label={isToday ? t('calTodayAria', { day: cell.day }) : undefined}>
                        {label}
                      </span>
                    </td>
                  )
                }
                const isSelected = selectedDate === cell.date
                return (
                  <td key={cell.date}>
                    <button
                      type="button"
                      className={`day-btn has-events${isSelected ? ' selected' : ''}${isToday ? ' today' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedDate(isSelected ? null : cell.date)}
                    >
                      <span aria-hidden="true">{label}</span>
                      <span className="day-count" aria-hidden="true">
                        {count}×
                      </span>
                      <span className="sr-only">
                        {(count > 1 ? t('calDayAriaMany', { date: dayHeading(cell.date, tag), n: count }) : t('calDayAriaOne', { date: dayHeading(cell.date, tag) })) +
                          (isToday ? t('calTodaySuffix') : '')}
                      </span>
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="opening-heading">
        <span aria-hidden="true">✓</span> {t('ocConfirmedTitle')}
      </h3>
      {selectedDate ? (
        <p className="muted small">
          {t('calShowingDay', { date: dayHeading(selectedDate, tag) })}{' '}
          <button className="btn secondary small-btn" type="button" onClick={() => setSelectedDate(null)}>
            {t('ocShowAll')}
          </button>
        </p>
      ) : null}
      {groups.length > 0 ? (
        <div className="release-groups">
          {groups.map((group) => (
            <div key={group.date} className="release-day">
              <h4>
                {dayHeading(group.date, tag)}
                {group.date === today ? ` · ${t('calToday')}` : ''}
              </h4>
              <ul className="release-list">
                {group.events.map((event) => (
                  <ConfirmedRow key={`${event.ruleId}-${event.istDate}`} event={event} now={now} onOpenTemple={onOpenTemple} locale={locale} t={t} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="note empty">{t('ocConfirmedEmpty')}</p>
      )}
      {futureConfirmed.length > 1 ? (
        <button className="btn saffron" type="button" onClick={() => downloadQuotaBundleIcs(futureConfirmed, 'darshanslot-openings', locale)}>
          {t('calDownloadReminders', { n: futureConfirmed.length })}
        </button>
      ) : null}

      {win.notAnnounced.length > 0 ? (
        <>
          <h3 className="opening-heading">
            <span aria-hidden="true">…</span> {t('ocNotAnnouncedTitle', { n: win.notAnnounced.length })}
          </h3>
          <p className="muted small">{t('ocNotAnnouncedIntro')}</p>
          <ul className="opening-list">
            {groupByTemple(win.notAnnounced).map(({ temple, items }) => {
              const sources = [...new Set(items.map((item) => item.sourceUrl).filter((url): url is string => Boolean(url) && url !== temple.officialUrl))]
              return (
                <li key={temple.id}>
                  <p className="release-title">
                    <strong>{displayTempleName(locale, temple).short}</strong>
                  </p>
                  <ul className="opening-items">
                    {items.map((item) => {
                      const pattern = patternLine(item, locale, t)
                      return (
                        <li key={item.ruleId}>
                          <span className="opening-item-title">{quotaTitle(locale, item.ruleId) ?? item.title}</span>
                          <span className="muted small">
                            {t('ocFor', { label: localizeForLabel(locale, item.forLabel) })} · {t('ocNotPublished')}
                          </span>
                          {pattern ? <span className="muted small">{pattern}</span> : null}
                        </li>
                      )
                    })}
                  </ul>
                  <p className="row opening-links">
                    {sources.map((url) => (
                      <SourceLink key={url} url={url} t={t} bare />
                    ))}
                    {temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : <a href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                      {t('calCheckDomain', { domain: temple.officialDomain })}
                    </a>}
                  </p>
                </li>
              )
            })}
          </ul>
        </>
      ) : null}

      {win.noFixedDate.length > 0 ? (
        <details className="awaiting">
          <summary>{t('ocNoFixedTitle', { n: win.noFixedDate.length })}</summary>
          <p className="muted small">{t('ocNoFixedIntro')}</p>
          <ul>
            {win.noFixedDate.map((item) => (
              <li key={item.ruleId}>
                <strong>{displayTempleName(locale, item.temple).short}:</strong> {quotaTitle(locale, item.ruleId) ?? item.title}.{' '}
                {item.temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : <a href={item.temple.officialUrl} target="_blank" rel="noopener noreferrer">
                  {t('calCheckDomain', { domain: item.temple.officialDomain })}
                </a>}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <p className="muted small">{t('ocFootnote')}</p>
    </section>
  )
}
