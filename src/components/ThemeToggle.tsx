import { useEffect, useState } from 'react'
import type { Translator } from '../i18n'
import { currentTheme, nextTheme, THEME_KEY, type ThemeChoice } from '../lib/theme'

const media = () => window.matchMedia?.('(prefers-color-scheme: dark)')

/** Sun or moon button in the header. The choice is kept on this device only. */
export function ThemeToggle({ t }: { t: Translator }) {
  const [theme, setTheme] = useState<ThemeChoice>(() => currentTheme(document.documentElement, Boolean(media()?.matches)))

  useEffect(() => {
    const m = media()
    if (!m) return
    const onChange = () => setTheme(currentTheme(document.documentElement, m.matches))
    m.addEventListener('change', onChange)
    return () => m.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--chrome').trim()
    if (meta && bg) meta.setAttribute('content', bg)
  }, [theme])

  const toggle = () => {
    const next = nextTheme(theme)
    document.documentElement.setAttribute('data-theme', next)
    try {
      window.localStorage.setItem(THEME_KEY, next)
    } catch {
      /* private mode */
    }
    setTheme(next)
  }

  const label = theme === 'dark' ? t('themeToLight') : t('themeToDark')
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z" />
        </svg>
      )}
    </button>
  )
}
