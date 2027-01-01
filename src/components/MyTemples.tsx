import type { Festival } from '../data/festivals'
import { TEMPLES } from '../data/temples'
import {
  countdownLabelsFor,
  displayTempleName,
  intlTag,
  quotaTitle,
  type DictKey,
  type I18nProps,
  type Locale,
  type Translator,
} from '../i18n'
import { daysUntilFestival } from '../lib/festivals'
import { formatCountdown, formatIstDateTime, parseIsoDate } from '../lib/ist'
import { myTempleDigests, type TempleDigest } from '../lib/myTemples'
import { countdownAllowed, trustFromSourceKind } from '../lib/trust'
import { TempleSketch } from './TempleSketch'
import { TrustBadge } from './TrustBadge'
import '../styles/my-temples.css'
import { dateFormat } from '../lib/dateFormat'

function festivalDay(iso: string, locale: Locale): string {
  const { year, month, day } = parseIsoDate(iso)
  return dateFormat(intlTag(locale), { timeZone: 'UTC', day: 'numeric', month: 'short', numberingSystem: 'latn' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  )
}

function festivalWhen(festival: Festival, now: Date, t: Translator): string {
  const days = daysUntilFestival(festival, now)
  if (days <= 0) return t('calToday')
  if (days === 1) return t('festTomorrow')
  return t('festDaysAway', { n: days })
}

function festivalTrust(festival: Festival) {
  return trustFromSourceKind(
    festival.trust === 'reported' ? 'news-report' : festival.trust === 'confirmed' ? 'official-notice' : 'past-official-notices',
  )
}

function DigestCard({
  digest,
  now,
  onOpenTemple,
  onRemove,
  locale,
  t,
}: { digest: TempleDigest; now: Date; onOpenTemple: (id: string) => void; onRemove: (id: string) => void } & I18nProps) {
  const { temple, nextQuota, festival, rush } = digest
  const name = displayTempleName(locale, temple).short
  return (
    <li className="mt-card">
      <button type="button" className="mt-open" onClick={() => onOpenTemple(temple.id)} aria-label={t('mtOpen', { name })}>
        <TempleSketch templeId={temple.id} className="mt-sketch" />
        <strong className="mt-name">{name}</strong>
      </button>
      <button type="button" className="mt-remove" onClick={() => onRemove(temple.id)} aria-label={t('mtRemove', { name })} title={t('mtRemove', { name })}>
        ★
      </button>
      <dl className="mt-facts">
        <div>
          <dt>{t('mtNextOpening')}</dt>
          {nextQuota ? (
            <dd>
              <span className="mt-what">{quotaTitle(locale, nextQuota.ruleId) ?? nextQuota.title}</span>
              <span className="mt-when">
                {formatIstDateTime(nextQuota.opensAt, intlTag(locale))} IST ·{' '}
                {countdownAllowed(nextQuota.sourceKind) ? (
                  <span className="countdown">{formatCountdown(nextQuota.opensAt.getTime() - now.getTime(), countdownLabelsFor(t))}</span>
                ) : (
                  <span className="not-confirmed">{t('dateNotConfirmed')}</span>
                )}
              </span>
              <TrustBadge trust={trustFromSourceKind(nextQuota.sourceKind)} t={t} quiet />
            </dd>
          ) : (
            <dd className="muted">{(temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('mtNoDate', { domain: temple.officialDomain }))}</dd>
          )}
        </div>
        {festival ? (
          <div>
            <dt>{t('mtFestival')}</dt>
            <dd>
              <span className="mt-what">{t(`festName_${festival.id}` as DictKey)}</span>
              <span className="mt-when">
                {festivalDay(festival.start, locale)} · {festivalWhen(festival, now, t)}
              </span>
              <TrustBadge trust={festivalTrust(festival)} t={t} quiet />
            </dd>
          </div>
        ) : null}
      </dl>
      {rush ? (
        <p className="mt-rush" role="note">
          {t('mtRush', { name: t(`festName_${rush.id}` as DictKey) })}
        </p>
      ) : null}
    </li>
  )
}

/**
 * The temples this visitor saved, at the top of the home page, each with what is next there:
 * the next dated opening, the next festival and any crowd warning. Kept on this phone only.
 * With nothing saved, it offers the temples they opened lately so one tap pins them.
 */
export function MyTemples({
  favourites,
  recent,
  now,
  onOpenTemple,
  onToggleSave,
  locale,
  t,
}: {
  favourites: string[]
  recent: string[]
  now: Date
  onOpenTemple: (id: string) => void
  onToggleSave: (id: string) => void
} & I18nProps) {
  const digests = myTempleDigests(TEMPLES, favourites, now)
  const recentOnly = recent.filter((id) => !favourites.includes(id)).map((id) => TEMPLES.find((temple) => temple.id === id)).filter((temple) => temple !== undefined)
  if (digests.length === 0 && recentOnly.length === 0) return null
  return (
    <section className="panel my-temples" id="my-temples" aria-labelledby="my-temples-title">
      <div className="mt-head">
        <h2 className="section-title compact" id="my-temples-title">
          {t('mtTitle')}
        </h2>
        <p className="muted small">{digests.length > 0 ? t('mtSub') : t('mtEmpty')}</p>
      </div>
      {digests.length > 0 ? (
        <ul className="mt-list">
          {digests.map((digest) => (
            <DigestCard key={digest.temple.id} digest={digest} now={now} onOpenTemple={onOpenTemple} onRemove={onToggleSave} locale={locale} t={t} />
          ))}
        </ul>
      ) : null}
      {recentOnly.length > 0 ? (
        <div className="mt-recent">
          <strong className="small">{t('mtRecent')}</strong>
          <ul>
            {recentOnly.map((temple) => {
              const name = displayTempleName(locale, temple).short
              return (
                <li key={temple.id}>
                  <button type="button" className="tag tag-btn" onClick={() => onOpenTemple(temple.id)}>
                    {name}
                  </button>
                  <button type="button" className="mt-add" onClick={() => onToggleSave(temple.id)} aria-label={t('mtAdd', { name })}>
                    ☆
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
