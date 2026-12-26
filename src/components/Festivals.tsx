import { useMemo, useState } from 'react'
import {
  FESTIVALS,
  FESTIVALS_AWAITING,
  FESTIVALS_REVIEWED_ON,
  FESTIVAL_SOURCES,
  type Festival,
} from '../data/festivals'
import { TEMPLES, getTemple } from '../data/temples'
import { displayTempleName, intlTag, trustLabel, type DictKey, type I18nProps, type Locale, type Translator } from '../i18n'
import {
  daysUntilFestival,
  downloadFestivalIcs,
  festivalEnd,
  festivalGoogleUrl,
  groupFestivalsByMonth,
  upcomingFestivals,
  type FestivalCalendarText,
} from '../lib/festivals'
import { formatIstMonthYear, parseIsoDate } from '../lib/ist'
import { trustFromSourceKind } from '../lib/trust'
import { TrustBadge } from './TrustBadge'

const FESTIVAL_TEMPLE_IDS = new Set(FESTIVALS.flatMap((festival) => festival.templeIds))

function formatDay(iso: string, locale: Locale, withWeekday = true): string {
  const { year, month, day } = parseIsoDate(iso)
  return new Intl.DateTimeFormat(intlTag(locale), {
    timeZone: 'UTC',
    ...(withWeekday ? { weekday: 'short' as const } : {}),
    day: 'numeric',
    month: 'short',
    numberingSystem: 'latn',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

function formatChecked(iso: string, locale: Locale): string {
  const { year, month, day } = parseIsoDate(iso)
  return new Intl.DateTimeFormat(intlTag(locale), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  )
}

function festivalName(t: Translator, festival: Pick<Festival, 'id'>): string {
  return t(`festName_${festival.id}` as DictKey)
}

function festivalTrust(festival: Festival) {
  return trustFromSourceKind(festival.trust === 'reported' ? 'news-report' : 'past-official-notices')
}

function sourceLabel(t: Translator, festival: Festival): string {
  return t(`festSrc_${festival.sourceId}` as DictKey)
}

function templeNames(festival: Festival, locale: Locale): string {
  return festival.templeIds
    .map((id) => getTemple(id))
    .filter((temple) => temple !== undefined)
    .map((temple) => displayTempleName(locale, temple).short)
    .join(', ')
}

function calendarText(festival: Festival, locale: Locale, t: Translator): FestivalCalendarText {
  return {
    summary: `${trustLabel(t, festival.trust)}: ${festivalName(t, festival)} (${templeNames(festival, locale)})`,
    lines: [
      t('festRushNote'),
      t('festIcsCheck'),
      t('calSource', { source: sourceLabel(t, festival) }),
    ],
  }
}

function dateRange(festival: Festival, locale: Locale): string {
  const end = festivalEnd(festival)
  if (end !== festival.start) return `${formatDay(festival.start, locale)} – ${formatDay(end, locale)}`
  const { year, month, day } = parseIsoDate(festival.start)
  return new Intl.DateTimeFormat(intlTag(locale), { timeZone: 'UTC', weekday: 'long' }).format(new Date(Date.UTC(year, month - 1, day)))
}

function whenLabel(festival: Festival, now: Date, t: Translator): string {
  const days = daysUntilFestival(festival, now)
  if (days === 0) return t('calToday')
  if (days === 1) return t('festTomorrow')
  return t('festDaysAway', { n: days })
}

function FestivalRow({
  festival,
  now,
  onOpenTemple,
  locale,
  t,
  showTemples = true,
}: { festival: Festival; now: Date; onOpenTemple: (id: string) => void; showTemples?: boolean } & I18nProps) {
  const source = FESTIVAL_SOURCES[festival.sourceId]
  const text = calendarText(festival, locale, t)
  const temples = festival.templeIds.map((id) => getTemple(id)).filter((temple) => temple !== undefined)
  return (
    <li className="release-row festival-row">
      <div className="release-time">
        <strong>{formatDay(festival.start, locale, false)}</strong>
        <span className="muted">{whenLabel(festival, now, t)}</span>
      </div>
      <div className="release-body">
        <p className="release-title">
          <strong>{festivalName(t, festival)}</strong>
        </p>
        {locale !== 'en' ? <small className="orig-name">{festival.name}</small> : null}
        <p className="muted">{dateRange(festival, locale)}</p>
        <div className="row">
          <TrustBadge trust={festivalTrust(festival)} t={t} explain={festival.trust === 'expected' ? t('festExpectedNote') : undefined} />
        </div>
        <p className="festival-rush">{t('festRushNote')}</p>
        <p className="source">
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            {t('calSource', { source: sourceLabel(t, festival) })} ↗
          </a>
        </p>
        <div className="row">
          {showTemples
            ? temples.map((temple) => (
                <button key={temple.id} className="btn secondary small-btn" type="button" onClick={() => onOpenTemple(temple.id)}>
                  {t('festPlanVisit', { temple: displayTempleName(locale, temple).short })}
                </button>
              ))
            : null}
          <button className="btn secondary small-btn" type="button" onClick={() => downloadFestivalIcs(festival, text)}>
            {t('downloadIcs')}
          </button>
          <a className="btn secondary small-btn" href={festivalGoogleUrl(festival, text)} target="_blank" rel="noopener noreferrer">
            {t('addGoogleCalendar')} ↗
          </a>
        </div>
      </div>
    </li>
  )
}

export function FestivalCalendar({ now, onOpenTemple, locale, t }: { now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const [templeId, setTempleId] = useState('all')
  const dayKey = Math.floor(now.getTime() / 3_600_000)
  const festivals = useMemo(() => upcomingFestivals(new Date(dayKey * 3_600_000), { templeId }), [dayKey, templeId])
  const groups = groupFestivalsByMonth(festivals)
  const awaiting = FESTIVALS_AWAITING.filter((item) => templeId === 'all' || item.templeId === templeId)
  const filterTemples = TEMPLES.filter((temple) => FESTIVAL_TEMPLE_IDS.has(temple.id) || FESTIVALS_AWAITING.some((item) => item.templeId === temple.id))

  return (
    <section className="panel tool-panel" id="festivals" aria-labelledby="festivals-title">
      <h2 className="section-title compact" id="festivals-title">
        {t('festTitle')}
      </h2>
      <p className="muted">{t('festIntro')}</p>

      <div className="calendar-controls">
        <label className="field">
          <span>{t('festFilterLabel')}</span>
          <select value={templeId} onChange={(event) => setTempleId(event.target.value)}>
            <option value="all">{t('festFilterAll')}</option>
            {filterTemples.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {displayTempleName(locale, temple).short}
              </option>
            ))}
          </select>
        </label>
      </div>

      {groups.length > 0 ? (
        <div className="release-groups">
          {groups.map((group) => (
            <div key={group.key} className="release-day">
              <h3>{formatIstMonthYear(group.year, group.month, intlTag(locale))}</h3>
              <ul className="release-list">
                {group.festivals.map((festival) => (
                  <FestivalRow key={festival.id} festival={festival} now={now} onOpenTemple={onOpenTemple} locale={locale} t={t} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="note empty">{t('festEmpty')}</p>
      )}

      {awaiting.length > 0 ? (
        <details className="awaiting" open={templeId !== 'all' && groups.length === 0}>
          <summary>
            <span aria-hidden="true">…</span> {t('festAwaitingSummary', { n: awaiting.length })}
          </summary>
          <p className="muted small">{t('festAwaitingNote')}</p>
          <ul>
            {awaiting.map((item) => {
              const temple = getTemple(item.templeId)
              if (!temple) return null
              return (
                <li key={item.id}>
                  <strong>{displayTempleName(locale, temple).short}:</strong> {t(`festAwait_${item.id}` as DictKey)}.{' '}
                  <a href={temple.officialUrl} target="_blank" rel="noopener noreferrer">
                    {t('calCheckDomain', { domain: temple.officialDomain })}
                  </a>
                </li>
              )
            })}
          </ul>
        </details>
      ) : null}

      <p className="muted small">
        {t('festExpectedNote')} {t('festReviewed', { date: formatChecked(FESTIVALS_REVIEWED_ON, locale) })}
      </p>
    </section>
  )
}

/** The next few dated festivals at one temple, for its detail sheet. */
export function TempleFestivals({ templeId, now, locale, t, onShowAll }: { templeId: string; now: Date; onShowAll: () => void } & I18nProps) {
  const festivals = upcomingFestivals(now, { templeId }).slice(0, 3)
  const awaiting = FESTIVALS_AWAITING.filter((item) => item.templeId === templeId)
  if (festivals.length === 0 && awaiting.length === 0) return null
  return (
    <>
      <h3 className="section-title">{t('festSheetTitle')}</h3>
      {festivals.length > 0 ? (
        <ul className="release-list">
          {festivals.map((festival) => (
            <FestivalRow key={festival.id} festival={festival} now={now} onOpenTemple={() => undefined} showTemples={false} locale={locale} t={t} />
          ))}
        </ul>
      ) : null}
      {awaiting.length > 0 ? (
        <p className="muted small">
          {awaiting.map((item) => t(`festAwait_${item.id}` as DictKey)).join(' · ')}: {t('festAwaitingNote')}
        </p>
      ) : null}
      <button className="btn secondary small-btn" type="button" onClick={onShowAll}>
        {t('festSheetMore')}
      </button>
    </>
  )
}

