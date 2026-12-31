import { ALERTS_CHECKED_ON, hillAlertsFor, type AlertKind, type AlertLink, type AlertNote } from '../data/hillAlerts'
import { intlTag, type I18nProps } from '../i18n'
import type { Temple } from '../types'
import '../styles/hill-alerts.css'
import { dateFormat } from '../lib/dateFormat'

const GROUPS: Array<{ kind: AlertKind; title: 'haWeather' | 'haRoute' | 'haAll' }> = [
  { kind: 'weather', title: 'haWeather' },
  { kind: 'route', title: 'haRoute' },
  { kind: 'all', title: 'haAll' },
]

const NOTE_KEY: Record<AlertNote, 'haNoteSeason' | 'haNotePdf' | 'haNoteNowcast'> = {
  season: 'haNoteSeason',
  pdf: 'haNotePdf',
  nowcast: 'haNoteNowcast',
}

function dayLabel(day: string, tag: string): string {
  return dateFormat(tag, { numberingSystem: 'latn', timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${day}T00:00:00Z`))
}

/**
 * Weather and route alerts for hill and forest shrines: the official pages only (IMD, NDMA,
 * state, shrine board). We show no forecast or warning text of our own; the reader opens the page.
 */
export function HillAlerts({ temple, locale, t }: { temple: Temple } & I18nProps) {
  const alerts = hillAlertsFor(temple.id)
  if (!alerts) return null
  const titleId = `ha-title-${temple.id}`
  const tag = intlTag(locale)

  return (
    <section className="hill-alerts" aria-labelledby={titleId}>
      <h3 className="section-title compact" id={titleId}>
        {t('haTitle')}
      </h3>
      <p className="muted small">{t('haIntro')}</p>
      <p className="ha-area">{t('haArea', { area: alerts.area })}</p>
      {GROUPS.map(({ kind, title }) => {
        const links: AlertLink[] = alerts.links.filter((link) => link.kind === kind)
        if (!links.length) return null
        return (
          <div className="ha-group" key={kind}>
            <h4>{t(title)}</h4>
            <ul className="ha-list">
              {links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    <span lang="en">{link.label}</span> <span aria-hidden="true">↗</span>
                    <span className="sr-only"> ({t('ouPageLink')})</span>
                  </a>
                  {link.notes?.length ? <span className="ha-note">{link.notes.map((note) => t(NOTE_KEY[note])).join(' ')}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      <p className="ha-emergency">{t('haEmergency')}</p>
      <p className="muted small">{t('haFoot', { date: dayLabel(ALERTS_CHECKED_ON, tag) })}</p>
    </section>
  )
}
