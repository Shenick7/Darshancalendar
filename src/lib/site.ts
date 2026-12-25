export const SITE_URL = 'https://darshanslot.vercel.app'

export function templeUrl(templeId: string): string {
  return `${SITE_URL}/?temple=${encodeURIComponent(templeId)}`
}
