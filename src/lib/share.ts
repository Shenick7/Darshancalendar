import type { Temple } from '../types'

export function shareText(temple: Temple): string {
  return [
    `${temple.name} — official darshan notes`,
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
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText(temple))}`
}
