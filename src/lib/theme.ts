export type ThemeChoice = 'light' | 'dark'
export const THEME_KEY = 'darshan-theme'

/** The theme the page shows now: the saved choice, else the system setting. */
export function currentTheme(root: HTMLElement, prefersDark: boolean): ThemeChoice {
  const set = root.getAttribute('data-theme')
  if (set === 'light' || set === 'dark') return set
  return prefersDark ? 'dark' : 'light'
}

export function nextTheme(theme: ThemeChoice): ThemeChoice {
  return theme === 'dark' ? 'light' : 'dark'
}
