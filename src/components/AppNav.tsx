import type { Translator } from '../i18n'
import { VIEWS, hashForView, type View } from '../lib/views'

const LABEL = { home: 'tabHome', explore: 'tabExplore', calendar: 'tabCalendar', yatra: 'tabYatra' } as const

function NavIcon({ view }: { view: View }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {view === 'home' && (
        <>
          <path d="M4 11.5 12 5l8 6.5" />
          <path d="M6.5 10v9.5h11V10" />
          <path d="M10.5 19.5V15a1.5 1.5 0 0 1 3 0v4.5" />
        </>
      )}
      {view === 'explore' && (
        <>
          <path d="M12 3v2.2" />
          <path d="M9.4 8.6 12 5.2l2.6 3.4" />
          <path d="M7.6 12.6 9.4 8.6h5.2l1.8 4" />
          <path d="M5.5 20.5 7.6 12.6h8.8l2.1 7.9Z" />
          <path d="M11 20.5v-3.2h2v3.2" />
        </>
      )}
      {view === 'calendar' && (
        <>
          <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
          <path d="M4 10.2h16M8.5 3.5v4M15.5 3.5v4" />
          <path d="M12 13.2c1.2 1.4 1.8 2.4 1.8 3.2a1.8 1.8 0 0 1-3.6 0c0-.8.6-1.8 1.8-3.2Z" />
        </>
      )}
      {view === 'yatra' && (
        <>
          <path d="M6.5 20.5c0-6 2-9.5 5.5-9.5s5.5 3.5 5.5 9.5" />
          <circle cx="12" cy="6.5" r="2.6" />
          <path d="M3.5 20.5h17" />
        </>
      )}
    </svg>
  )
}

/** Bottom navigation on phones and a top row on wider screens. Plain links, so Back works. */
export function AppNav({ view, t }: { view: View; t: Translator }) {
  const onAlerts = typeof window !== 'undefined' && window.location.pathname.startsWith('/ttd-alerts')
  return (
    <nav className="app-nav" aria-label={t('tabBarLabel')}>
      {VIEWS.map((item) => (
        <a key={item} href={item === 'home' ? '/' : `/${hashForView(item)}`} className="app-nav-item" aria-current={!onAlerts && view === item ? 'page' : undefined}>
          <NavIcon view={item} />
          <span>{t(LABEL[item])}</span>
        </a>
      ))}
      <a href="/ttd-alerts/" className="app-nav-item" aria-current={onAlerts ? 'page' : undefined}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M12 4.5a6 6 0 0 1 6 6v3.2l1.4 2.3H4.6L6 13.7V10.5a6 6 0 0 1 6-6Z" />
          <path d="M10 18.2a2 2 0 0 0 4 0" />
        </svg>
        <span>{t('ttdAlertsNav')}</span>
      </a>
    </nav>
  )
}
