import type { Temple } from '../types'

export const SITE_URL = 'https://darshancalendar.vercel.app'

export function templeDeepLink(temple: Temple): string {
  return `${SITE_URL}/?temple=${encodeURIComponent(temple.id)}`
}

export function shareText(temple: Temple): string {
  return [
    `${temple.name} — official darshan notes`,
    `Planner: ${templeDeepLink(temple)}`,
    `Official portal only: ${temple.officialUrl}`,
    `Dress code: ${temple.dressCode}`,
    `ID proof: ${temple.idProof}`,
    `Lockers / mobile: ${temple.lockerRules}`,
    'Shared from DarshanCalendar India. Book only on the verified official domain.',
  ].join('\n')
}

export function whatsappShareUrl(temple: Temple): string {
  return `https://wa.me/?text=${encodeURIComponent(shareText(temple))}`
}

export function xShareUrl(temple: Temple): string {
  const text = `${temple.name} — official quota calendar and verified portal only. ${templeDeepLink(temple)}`
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
}
