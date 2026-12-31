import type { DictKey, Translator } from '../i18n'
import type { Temple } from '../types'
import { OFFERINGS_CHECKED_LABEL, offeringsFor, type GivingPurpose } from '../data/offerings'

const PURPOSE_KEYS: Record<GivingPurpose, DictKey> = {
  general: 'gvPurposeGeneral',
  annadanam: 'gvPurposeAnnadanam',
  gaushala: 'gvPurposeGaushala',
  renovation: 'gvPurposeRenovation',
  pooja: 'gvPurposePooja',
  trustFund: 'gvPurposeTrustFund',
  rooms: 'gvPurposeRooms',
  bhog: 'gvPurposeBhog',
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/**
 * Donate and prasad, inside a temple's Book tab. Links only to the trust's own pages,
 * never a UPI ID, QR code, bank number or outside seller. Where we could not confirm an
 * official online page, it says so and points to the temple's own hundi or counter.
 */
export function GivingPanel({ temple, templeName, t }: { temple: Temple; templeName: string; t: Translator }) {
  const entry = offeringsFor(temple.id)
  const { donation, prasad } = entry

  const goToChecker = () => {
    const target = document.getElementById('verify-site')
    target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    target?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true })
  }

  return (
    <section className="panel tool-panel giving" aria-labelledby="giving-title">
      <p className="brand-kicker">{t('gvKicker')}</p>
      <h3 className="section-title compact" id="giving-title">
        {t('gvTitle')}
      </h3>

      <div className="giving-grid">
        <div className="check giving-card">
          <h4>{t('gvDonateHead')}</h4>
          {donation.status === 'online' ? (
            <>
              <p>{t('gvDonateOnline')}</p>
              {donation.onHome ? <p className="muted small">{t('gvDonateOnHome')}</p> : null}
              <p className="muted small">
                {t('gvCovers', { list: donation.purposes.map((p) => t(PURPOSE_KEYS[p])).join(', ') })}
              </p>
              <a className="btn" href={donation.url} target="_blank" rel="noopener noreferrer">
                {t('gvDonateBtn', { domain: hostOf(donation.url) })} ↗
              </a>
            </>
          ) : null}
          {donation.status === 'bank-page' ? (
            <>
              <p>{t('gvBankPage')}</p>
              <a className="btn" href={donation.url} target="_blank" rel="noopener noreferrer">
                {t('gvBankBtn', { domain: hostOf(donation.url) })} ↗
              </a>
            </>
          ) : null}
          {donation.status === 'not-confirmed' ? <p>{t('gvDonateNone')}</p> : null}
        </div>

        <div className="check giving-card">
          <h4>{t('gvPrasadHead')}</h4>
          {prasad.status === 'delivery' ? (
            <>
              <p>{t('gvPrasadDelivery')}</p>
              {prasad.onHome ? <p className="muted small">{t('gvPrasadOnHome')}</p> : null}
              <a className="btn" href={prasad.url} target="_blank" rel="noopener noreferrer">
                {t('gvPrasadBtn', { domain: hostOf(prasad.url) })} ↗
              </a>
            </>
          ) : null}
          {prasad.status === 'postal' ? (
            <>
              <p>{t('gvPrasadPostal')}</p>
              <a className="btn secondary" href={prasad.url} target="_blank" rel="noopener noreferrer">
                {t('gvPrasadPostalBtn', { domain: hostOf(prasad.url) })} ↗
              </a>
            </>
          ) : null}
          {prasad.status === 'not-found' ? <p>{t('gvPrasadNone')}</p> : null}
        </div>
      </div>

      <div className="verdict caution giving-safe" role="note" aria-labelledby="giving-safe-title">
        <strong id="giving-safe-title">{t('gvSafeTitle')}</strong>
        <ul className="giving-safe-list">
          <li>{t('gvSafe1')}</li>
          <li>{t('gvSafe2')}</li>
          <li>{t('gvSafe3')}</li>
          <li>{t('gvSafe4')}</li>
          <li>{t('gvSafe5')}</li>
        </ul>
        {entry.trustWarningUrl ? (
          <p>
            {t('gvTrustWarns', { name: templeName })}{' '}
            <a href={entry.trustWarningUrl} target="_blank" rel="noopener noreferrer">
              {t('gvTrustWarnBtn', { domain: hostOf(entry.trustWarningUrl) })} ↗
            </a>
          </p>
        ) : null}
        <div className="row">
          <button type="button" className="btn secondary" onClick={goToChecker}>
            {t('gvCheckLink')}
          </button>
        </div>
      </div>
      <p className="muted small">{t('gvChecked', { date: OFFERINGS_CHECKED_LABEL })}</p>
    </section>
  )
}
