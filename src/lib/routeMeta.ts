/** Per-route document title and description keys, applied after the app hydrates. */
export function isTtdAlertsPath(pathname: string): boolean {
  return /^\/ttd-alerts\/?$/.test(pathname)
}

export function routeMetaKeys(pathname: string): {
  title: 'metaTitle' | 'ttdAlertsMetaTitle'
  description: 'metaDescription' | 'ttdAlertsMetaDescription'
} {
  if (isTtdAlertsPath(pathname)) {
    return { title: 'ttdAlertsMetaTitle', description: 'ttdAlertsMetaDescription' }
  }
  return { title: 'metaTitle', description: 'metaDescription' }
}

/** Keep the tab title and the description tags on the current route, including after a language change. */
export function applyRouteMeta(
  pathname: string,
  translate: (key: 'metaTitle' | 'metaDescription' | 'ttdAlertsMetaTitle' | 'ttdAlertsMetaDescription') => string,
  doc: Pick<Document, 'title' | 'querySelector'> = document,
): void {
  const keys = routeMetaKeys(pathname)
  const title = translate(keys.title)
  const description = translate(keys.description)
  doc.title = title
  doc.querySelector('meta[name="description"]')?.setAttribute('content', description)
  doc.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
  doc.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
  doc.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title)
  doc.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description)
}
