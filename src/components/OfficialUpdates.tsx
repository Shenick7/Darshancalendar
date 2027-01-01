import { DRESS_RULES, PUBLISHED_HOURS, VISIT_RULES } from '../data/devotee'
import { TEMPLE_SOURCES } from '../data/sources'
import officialLog from '../data/official-updates.json'
import { intlTag, type I18nProps } from '../i18n'
import { officialPagesFor, templeUpdates } from '../lib/officialUpdates'
import type { Temple } from '../types'
import { dateFormat } from '../lib/dateFormat'

const EXTRA_SOURCES = [...DRESS_RULES, ...PUBLISHED_HOURS, ...VISIT_RULES].map((entry) => ({ templeId: entry.templeId, source: entry.source }))

function dayLabel(day: string, tag: string): string {
  return dateFormat(tag, { numberingSystem: 'latn', timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(`${day}T00:00:00Z`))
}

function checkLabel(date: Date, tag: string): string {
  return dateFormat(tag, { numberingSystem: 'latn', timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hourCycle: 'h12' }).format(date)
}

/**
 * "What changed this week": new notice-like lines the temple data check saw on this
 * temple's official pages, quoted and linked. Nothing here is our own reading of the page.
 */
export function OfficialUpdates({ temple, now, locale, t }: { temple: Temple; now: Date } & I18nProps) {
  const pages = officialPagesFor(temple, TEMPLE_SOURCES[temple.id], EXTRA_SOURCES)
  if (!pages.length) return null
  const view = templeUpdates(officialLog, temple.id, pages, now)
  const tag = intlTag(locale)
  const titleId = `ou-title-${temple.id}`

  let status: string | null = null
  if (view.state === 'stale' && view.lastCheck) status = t('ouStale', { date: checkLabel(view.lastCheck, tag) })
  else if (view.state === 'starting') status = view.startedOn ? t('ouStarting', { date: dayLabel(view.startedOn, tag) }) : t('ouStartingSoon')
  else if (!view.items.length && view.lastCheck) {
    status = t('ouNone', { date: checkLabel(view.lastCheck, tag) })
    if (view.lastSeen) status += ` ${t('ouLastSeen', { date: dayLabel(view.lastSeen, tag) })}`
  }

  return (
    <section className="official-updates" aria-labelledby={titleId}>
      <h3 className="section-title compact" id={titleId}>
        {t('ouTitle')}
      </h3>
      <p className="muted small">{t('ouIntro', { n: String(view.pageCount) })}</p>
      {view.items.length ? (
        <ol className="ou-list">
          {view.items.map((item) => (
            <li key={`${item.url}-${item.day}`} className="ou-item">
              <p className="ou-head">
                <time dateTime={item.day}>{dayLabel(item.day, tag)}</time>
                <a href={item.url} target="_blank" rel="noopener noreferrer" lang="en">
                  {item.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> ({t('ouPageLink')})</span>
                </a>
              </p>
              {item.added.length ? (
                <div className="ou-lines">
                  <p className="ou-kind">{t('ouNew')}</p>
                  {item.added.map((line) => (
                    <blockquote key={line} cite={item.url}>
                      <p>{line}</p>
                    </blockquote>
                  ))}
                </div>
              ) : null}
              {item.removed.length ? (
                <div className="ou-lines ou-removed">
                  <p className="ou-kind">{t('ouRemoved')}</p>
                  {item.removed.map((line) => (
                    <blockquote key={line} cite={item.url}>
                      <p>{line}</p>
                    </blockquote>
                  ))}
                </div>
              ) : null}
              {item.many ? <p className="muted small">{t('ouMany')}</p> : null}
            </li>
          ))}
        </ol>
      ) : null}
      {status ? <p className="ou-status">{status}</p> : null}
      <p className="muted small">{t('ouNote')}</p>
    </section>
  )
}
