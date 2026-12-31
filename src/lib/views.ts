/** The four screens of the app, kept in the address after #/ so Back and shared links work. */
export const VIEWS = ['home', 'explore', 'calendar', 'yatra'] as const
export type View = (typeof VIEWS)[number]

export function viewFromHash(hash: string): View {
  // A shared trip plan (#trip=… or #/yatra?trip=…) opens on My Yatra, where the trip planner lives.
  if (/[#?&/]trip=/.test(hash)) return 'yatra'
  const name = hash.replace(/^#\/?/, '').split(/[?&]/)[0]
  return (VIEWS as readonly string[]).includes(name) ? (name as View) : 'home'
}

export function hashForView(view: View): string {
  return view === 'home' ? '#/' : `#/${view}`
}
