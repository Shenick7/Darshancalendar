import type { SourceRef } from '../data/devotee'
import type { GuideSection } from '../data/guides/types'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})

export function citation(ref: SourceRef | undefined) {
  if (!ref || (ref.kind !== 'temple' && ref.kind !== 'government')) return null
  if (!URL.canParse(ref.url)) return null
  const url = new URL(ref.url)
  if (url.protocol !== 'https:' || url.username || url.password) return null
  const date = new Date(ref.checkedOn + 'T00:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== ref.checkedOn) return null
  const publisher = ref.kind === 'government' ? 'Government' : 'Temple or trust'
  return { ...ref, publisher, host: url.hostname, reviewed: dateFormat.format(date) }
}

// Resolve original indices before filtering. Never silently substitute a different citation.
export function evidence(section: GuideSection, item: { src: number[] }) {
  const refs = item.src.map(i => citation(section.sources[i]))
  if (!refs.length || refs.some(ref => !ref)) return null
  const sources = refs.filter(ref => ref !== null)
  const oldest = sources.reduce((a, b) => a.checkedOn < b.checkedOn ? a : b)
  const summary = sources.length === 1
    ? sources[0].publisher + ' source · Reviewed ' + oldest.reviewed
    : sources.length + ' sources · Earliest review ' + oldest.reviewed
  return { summary, sources }
}

export const correctionNotice = 'Reports are public on GitHub. Leave out booking numbers, ID, contact and payment details.'

export function correctionUrl(site: string, templeId: string, sectionId: string) {
  const page = site + '/temple/' + encodeURIComponent(templeId) + '/#guide-' + encodeURIComponent(sectionId)
  const query = new URLSearchParams({
    title: 'Guide correction · ' + templeId + ' · ' + sectionId,
    body: [correctionNotice, '', page, '', 'Which sentence needs correcting?', '', 'Suggested change', '', 'Temple or government source URL and date', ''].join('\n'),
  })
  return 'https://github.com/Shenick7/Darshancalendar/issues/new?' + query.toString()
}
