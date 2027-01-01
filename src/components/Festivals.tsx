import { type Festival } from '../data/festivals'
import { getTemple } from '../data/temples'
import { displayTempleName, intlTag, type DictKey, type I18nProps, type Locale, type Translator } from '../i18n'
import { daysUntilFestival, upcomingFestivals } from '../lib/festivals'
import { parseIsoDate } from '../lib/ist'
import { festivalIcsPath, festivalsPagePath } from '../lib/site'
import { trustFromSourceKind } from '../lib/trust'
import { TrustBadge } from './TrustBadge'
import { FestivalArt } from './FestivalArt'
import { rushAlert } from '../lib/festivalRush'
import { dateFormat } from '../lib/dateFormat'

/** How many festivals the home page and a temple sheet show. The rest live on /festivals/. */
const PREVIEW = 3

function formatDay(iso: string, locale: Locale): string {
  const { year, month, day } = parseIsoDate(iso)
  return dateFormat(intlTag(locale), { timeZone: 'UTC', day: 'numeric', month: 'short', numberingSystem: 'latn' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  )
}

function whenLabel(festival: Festival, now: Date, t: Translator): string {
  const days = daysUntilFestival(festival, now)
  if (days === 0) return t('calToday')
  if (days === 1) return t('festTomorrow')
  return t('festDaysAway', { n: days })
}

function festivalTrust(festival: Festival) {
  return trustFromSourceKind(
    festival.trust === 'reported' ? 'news-report' : festival.trust === 'confirmed' ? 'official-notice' : 'past-official-notices',
  )
}

/** One short row: date, name, temples, status. Explanations are said once, above or below the list. */
function FestivalRow({
  festival,
  now,
  onOpenTemple,
  withCalendarLink,
  locale,
  t,
}: { festival: Festival; now: Date; onOpenTemple?: (id: string) => void; withCalendarLink?: boolean } & I18nProps) {
  const temples = festival.templeIds.map((id) => getTemple(id)).filter((temple) => temple !== undefined)
  const end = festival.end && festival.end !== festival.start ? ` – ${formatDay(festival.end, locale)}` : ''
  return (
    <li className="fest-row">
      <div className="fest-date">
        <strong>
          {formatDay(festival.start, locale)}
          {end}
        </strong>
        <span className="muted">{whenLabel(festival, now, t)}</span>
      </div>
      <div className="fest-body">
        <p className="fest-name">
          <strong>{t(`festName_${festival.id}` as DictKey)}</strong>{' '}
          <TrustBadge trust={festivalTrust(festival)} t={t} quiet />
        </p>
        <p className="fest-temples">
          {onOpenTemple
            ? temples.map((temple) => (
                <button key={temple.id} type="button" className="link-btn" onClick={() => onOpenTemple(temple.id)}>
                  {displayTempleName(locale, temple).short}
                </button>
              ))
            : null}
          {withCalendarLink ? (
            <a href={festivalIcsPath(festival.id, locale)} download>
              {t('downloadIcs')}
            </a>
          ) : null}
        </p>
      </div>
    </li>
  )
}

/** Home page: the next three festivals, one explanation, and a link to the full list. */
export function FestivalCalendar({ now, onOpenTemple, locale, t }: { now: Date; onOpenTemple: (id: string) => void } & I18nProps) {
  const festivals = upcomingFestivals(now).slice(0, PREVIEW)
  return (
    <section className="panel tool-panel" id="festivals" aria-labelledby="festivals-title">
      {festivals[0] ? (
        <div className="festival-banner">
          <FestivalArt festivalId={festivals[0].id} />
        </div>
      ) : null}
      <h2 className="section-title compact" id="festivals-title">
        {t('festTitle')}
      </h2>
      <p className="muted">{t('festIntro')}</p>
      <p className="muted small">{t('festExpectedNote')}</p>
      {festivals.length > 0 ? (
        <ul className="fest-list">
          {festivals.map((festival) => (
            <FestivalRow key={festival.id} festival={festival} now={now} onOpenTemple={onOpenTemple} locale={locale} t={t} />
          ))}
        </ul>
      ) : null}
      <a className="btn secondary small-btn" href={festivalsPagePath(locale)}>
        {t('festSeeAll')} ›
      </a>
    </section>
  )
}

/** A temple's sheet: its next festivals with a calendar file each. */
export function TempleFestivals({ templeId, now, locale, t }: { templeId: string; now: Date } & I18nProps) {
  const festivals = upcomingFestivals(now, { templeId }).slice(0, PREVIEW)
  if (festivals.length === 0) return null
  const rush = rushAlert(templeId, now)
  return (
    <>
      {rush ? (
        <div className="rush-alert" role="note">
          <FestivalArt festivalId={rush.id} className="rush-art" />
          <div>
            <p className="rush-title">
              <strong>{t('festRushAlertTitle')}</strong> <TrustBadge trust={festivalTrust(rush)} t={t} quiet />
            </p>
            <p className="small">
              {t('festRushAlert', {
                name: t(`festName_${rush.id}` as DictKey),
                dates: rush.end && rush.end !== rush.start ? `${formatDay(rush.start, locale)} – ${formatDay(rush.end, locale)}` : formatDay(rush.start, locale),
              })}
            </p>
          </div>
        </div>
      ) : null}
      <h3 className="section-title">{t('festSheetTitle')}</h3>
      <p className="muted small">{t('festExpectedNote')}</p>
      <ul className="fest-list">
        {festivals.map((festival) => (
          <FestivalRow key={festival.id} festival={festival} now={now} withCalendarLink locale={locale} t={t} />
        ))}
      </ul>
      <p className="muted small">
        {t('festRushNote')} <a href={`${festivalsPagePath(locale)}?temple=${encodeURIComponent(templeId)}`}>{t('festSheetMore')} ›</a>
      </p>
    </>
  )
}
