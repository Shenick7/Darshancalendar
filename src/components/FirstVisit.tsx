import type { Temple } from '../types'
import type { I18nProps } from '../i18n'
import { walkthroughFor, type WalkIcon } from '../data/walkthroughs'
import { dateFormat } from '../lib/dateFormat'

/** Original line icons, 24×24, drawn with the current text colour. */
const ICONS: Record<WalkIcon, string> = {
  arrive: 'M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z M12 8.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
  card: 'M3 6h18v12H3z M6 10h5 M6 14h7 M15 9.5h3v4h-3z',
  locker: 'M6 3h12v18H6z M6 12h12 M15 7.5v1.5 M15 15.5v1.5',
  shoes: 'M4 15c0-3 2-5 4-6l2 2c1.5 1.5 4 1 6 1h2a2 2 0 0 1 2 2v2H4z M4 17h16',
  head: 'M12 4a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V8a4 4 0 0 1 4-4z M7 8c2-3 8-3 10 0 M6 21c0-3 3-5 6-5s6 2 6 5',
  wash: 'M12 3c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z M9.5 14a2.5 2.5 0 0 0 2.5 2.5',
  trek: 'M3 20l6-10 4 6 3-4 5 8z M9 6a1.5 1.5 0 1 0 0 0.1',
  queue: 'M5 9a2 2 0 1 0 0.1 0 M12 9a2 2 0 1 0 0.1 0 M19 9a2 2 0 1 0 0.1 0 M3 18v-3a2 2 0 0 1 4 0v3 M10 18v-3a2 2 0 0 1 4 0v3 M17 18v-3a2 2 0 0 1 4 0v3',
  darshan: 'M12 3c1.5 2 2 3.5 0 5.5C10 6.5 10.5 5 12 3z M6 13h12c0 3-2.7 5-6 5s-6-2-6-5z M9 21h6 M12 18v3',
  prasad: 'M4 12h16c0 4-3.6 7-8 7s-8-3-8-7z M9 9c0-1.5 1-2 1-3 M14 9c0-1.5 1-2 1-3',
  help: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 11v6 M12 7.5v0.5',
}

function formatChecked(iso: string): string {
  return dateFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))
}

/**
 * "First visit, step by step": a drawn strip of what a first-time pilgrim meets,
 * in order, from the temple's own pages. Only temples we have written up show it.
 */
export function FirstVisit({ temple, t }: { temple: Temple } & I18nProps) {
  const walk = walkthroughFor(temple.id)
  if (!walk) return null
  return (
    <section className="first-visit" aria-labelledby="first-visit-title">
      <h3 id="first-visit-title" className="section-title">
        {t('fvTitle')}
      </h3>
      <p className="muted small">{t('fvIntro')}</p>
      <ol className="fv-steps" lang="en">
        {walk.steps.map((step, index) => (
          <li key={index} className="fv-step">
            <span className="fv-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS[step.icon]} />
              </svg>
            </span>
            <div className="fv-body">
              <span className="fv-num">{t('fvStep', { n: index + 1 })}</span>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <ul className="fv-sources">
        {walk.sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              {t('fvSource', { source: source.label, date: formatChecked(source.checkedOn) })} ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
