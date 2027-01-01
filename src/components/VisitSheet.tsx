import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { dressRuleFor } from '../data/devotee'
import { formatIstDateTime } from '../lib/ist'
import { SITE_URL } from '../lib/site'
import { trustFromSourceKind } from '../lib/trust'
import { displayTempleName, intlTag, quotaTitle, templeChecklist, templeProse, trustLabel, type I18nProps } from '../i18n'
import type { Temple, UpcomingQuota } from '../types'
import { TempleSketch } from './TempleSketch'
import { dateFormat } from '../lib/dateFormat'

/** The same mark as the site header, kept small for paper. */
function PaperMark() {
  return (
    <svg className="vs-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="#7A1F2B" />
      <rect x="11" y="15" width="42" height="39" rx="7" fill="#FAF7F2" />
      <path d="M11 22a7 7 0 0 1 7-7h28a7 7 0 0 1 7 7v3H11z" fill="#D9A441" />
      <path d="M32 27.5c2.9 3.3 4.4 5.7 4.4 8a4.4 4.4 0 0 1-8.8 0c0-2.3 1.5-4.7 4.4-8z" fill="#E8862A" />
      <path d="M19 41.5h26c-1.4 5.6-6.6 8.5-13 8.5s-11.6-2.9-13-8.5zM45 41.5l4.5-1.8-2.2 3.6z" fill="#B45309" />
    </svg>
  )
}

/**
 * One printable page per temple: dates, dress, ID, phone rules, timings and a tick list,
 * with blank lines for the family's own notes. Rendered only while printing, so it costs
 * nothing on screen.
 */
export function VisitSheet({
  temple,
  quotas,
  now,
  locale,
  t,
  onDone,
}: { temple: Temple; quotas: UpcomingQuota[]; now: Date; onDone: () => void } & I18nProps) {
  useEffect(() => {
    document.body.classList.add('printing-visit')
    const finish = () => onDone()
    window.addEventListener('afterprint', finish)
    // Let the portal paint before the print dialog opens.
    const timer = window.setTimeout(() => window.print(), 60)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('afterprint', finish)
      document.body.classList.remove('printing-visit')
    }
  }, [onDone])

  return createPortal(<VisitSheetBody temple={temple} quotas={quotas} now={now} locale={locale} t={t} />, document.body)
}

/** The printable page itself, kept pure so it can be tested without a browser. */
export function VisitSheetBody({ temple, quotas, now, locale, t }: { temple: Temple; quotas: UpcomingQuota[]; now: Date } & I18nProps) {
  const names = displayTempleName(locale, temple)
  const dress = dressRuleFor(temple.id)
  const tag = intlTag(locale)
  const printedOn = dateFormat(tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(now)
  const site = SITE_URL.replace(/^https?:\/\//, '')

  return (
    <section className="visit-sheet" lang={locale} aria-label={t('visitSheetTitle')}>
      <header className="vs-head">
        <PaperMark />
        <div>
          <p className="vs-kicker">{t('visitSheetTitle')}</p>
          <h1>{names.name}</h1>
          <p className="vs-place">
            {names.place} · {names.deity}
          </p>
        </div>
        <TempleSketch templeId={temple.id} className="vs-sketch" />
      </header>
      <p className="vs-unofficial">{(temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('visitSheetUnofficial', { domain: temple.officialDomain }))}</p>

      <div className="vs-cols">
        <div>
          <h2>{t('visitSheetOpenings')}</h2>
          {quotas.length > 0 ? (
            <ul className="vs-list">
              {quotas.slice(0, 4).map((quota) => (
                <li key={quota.ruleId}>
                  <strong>{formatIstDateTime(quota.opensAt, tag)}</strong>
                  <span> · {quotaTitle(locale, quota.ruleId) ?? quota.title}</span>
                  <em> ({trustLabel(t, trustFromSourceKind(quota.sourceKind).kind)})</em>
                </li>
              ))}
            </ul>
          ) : (
            <p>{(temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('awaitingNote', { domain: temple.officialDomain }))}</p>
          )}

          <h2>{t('darshanTimings')}</h2>
          <p>{templeProse(locale, temple, 'darshanTimings')}</p>

          <h2>{t('whatToWearTitle')}</h2>
          {dress && locale === 'en' ? (
            <p>
              <strong>{t('dressMen')}:</strong> {dress.men.wear}. <strong>{t('dressWomen')}:</strong> {dress.women.wear}.
              {dress.notAllowed ? (
                <>
                  {' '}
                  <strong>{t('dressNotAllowedLabel')}:</strong> {dress.notAllowed}.
                </>
              ) : null}
            </p>
          ) : (
            <p>{templeProse(locale, temple, 'dressCode')}</p>
          )}
        </div>
        <div>
          <h2>{t('idProof')}</h2>
          <p>{templeProse(locale, temple, 'idProof')}</p>
          <h2>{t('lockerRules')}</h2>
          <p>{templeProse(locale, temple, 'lockerRules')}</p>
          <h2>
            {t('nearestTrain')} · {t('nearestAirport')}
          </h2>
          <p>
            {templeProse(locale, temple, 'nearestRail')} · {templeProse(locale, temple, 'nearestAirport')}
          </p>
        </div>
      </div>

      <h2>{t('visitSheetTickTitle')}</h2>
      <ul className="vs-ticks">
        {templeChecklist(locale, temple).map((item) => (
          <li key={item}>
            <span className="vs-box" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>

      <div className="vs-write">
        <p>
          {t('visitSheetWhoGoing')}: <span className="vs-line" />
        </p>
        <p>
          {t('visitSheetBookingNo')}: <span className="vs-line" />
        </p>
      </div>

      <footer className="vs-foot">
        <p>{(temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('visitSheetPrinted', { date: printedOn, domain: temple.officialDomain }))}</p>
        <p>Darshan Slot · A Shenick Jain Product · {site}</p>
      </footer>
    </section>
  )
}

