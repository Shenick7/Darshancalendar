/**
 * Official live darshan streams. Each link is the trust's own live page, or the channel the
 * trust's own website links to; we checked that link on the trust's site on `checkedOn`.
 * No fan, news or aggregator channels (owner's rule: official only).
 *
 * We link out instead of embedding: the site's Content-Security-Policy allows no frames,
 * and a link keeps the page fast and keeps video trackers off DarshanSlot.
 *
 * None of these trusts publishes stream hours on the page we read, so no timings are shown.
 * Temples not listed here had no live page on their official site when we looked
 * (Vaishno Devi, Dwarka, Kamakhya, Amarnath, Ayodhya, Srisailam and
 * others): those pages show nothing rather than a guess. Khatu Shyam's listed site carries a
 * stream, but that site is not confirmed as the committee's own, so it is left out too.
 */
export interface LiveStream {
  templeId: string
  /** Who runs the stream, as the trust names itself. */
  by: string
  /** The live page or channel. Always https and on the trust's own site or the channel it links. */
  url: string
  kind: 'video' | 'audio'
  /** Official page where we found the link. */
  foundOn: string
  checkedOn: string
}

const C = '2026-12-31'

export const LIVE_STREAMS: LiveStream[] = [
  {
    templeId: 'tirumala',
    by: 'Sri Venkateswara Bhakthi Channel (SVBC), TTD',
    url: 'https://www.svbcttd.com/',
    kind: 'video',
    foundOn: 'https://www.tirumala.org/',
    checkedOn: C,
  },
  {
    templeId: 'kashi',
    by: 'Shri Kashi Vishwanath Temple Trust',
    url: 'https://shrikashivishwanath.org/online/live_darshan',
    kind: 'video',
    foundOn: 'https://shrikashivishwanath.org/',
    checkedOn: C,
  },
  {
    templeId: 'mahakal',
    // The live player opens from the "Daily Live Darshan" button on the committee's home page.
    by: 'Shri Mahakaleshwar Temple Management Committee',
    url: 'https://www.shrimahakaleshwar.mp.gov.in/',
    kind: 'video',
    foundOn: 'https://www.shrimahakaleshwar.mp.gov.in/',
    checkedOn: C,
  },
  {
    templeId: 'somnath',
    by: 'Shree Somnath Trust',
    url: 'https://somnath.org/somnath-live-darshan',
    kind: 'video',
    foundOn: 'https://somnath.org/',
    checkedOn: C,
  },
  {
    templeId: 'siddhivinayak',
    by: 'Shree Siddhivinayak Ganapati Temple Trust',
    url: 'https://www.siddhivinayak.org/live-darshan/',
    kind: 'video',
    foundOn: 'https://www.siddhivinayak.org/temple-schedule/',
    checkedOn: C,
  },
  {
    templeId: 'shirdi',
    by: 'Shree Saibaba Sansthan Trust, Shirdi',
    url: 'https://sai.org.in/node/504',
    kind: 'video',
    foundOn: 'https://sai.org.in/en/faq',
    checkedOn: C,
  },
  {
    templeId: 'omkareshwar',
    by: 'Shri Omkareshwar Mandir Trust',
    url: 'https://shriomkareshwar.org/LiveDarshan.aspx',
    kind: 'video',
    foundOn: 'https://shriomkareshwar.org/FAQ.aspx',
    checkedOn: C,
  },
  {
    templeId: 'banke-bihari',
    by: 'Shri Banke Bihari Temple',
    url: 'https://bihariji.org/default.aspx#dvVideo',
    kind: 'video',
    foundOn: 'https://bihariji.org/public/darshan.aspx',
    checkedOn: C,
  },
  {
    templeId: 'golden-temple',
    by: 'Shiromani Gurdwara Parbandhak Committee (SGPC)',
    url: 'https://live.sgpc.net:8442/',
    kind: 'audio',
    foundOn: 'https://sgpc.net/?p=277',
    checkedOn: C,
  },
]

export function liveStreamFor(templeId: string): LiveStream | undefined {
  return LIVE_STREAMS.find((stream) => stream.templeId === templeId)
}

/** Temples whose trust publishes live queue figures we can read. */
export const LIVE_STATUS_TEMPLES = ['tirumala'] as const
