/**
 * Photos and chants from Wikimedia Commons, shown with their author and licence.
 * Files load straight from upload.wikimedia.org (hotlinking is allowed by Wikimedia), so the
 * site ships no copies and stays free to host. Nothing loads until a temple is opened, and a
 * chant loads only when someone taps Play.
 */

export interface CommonsFile {
  /** File name on Commons, with underscores, as in its address. */
  file: string
  /** First two hex digits of the MD5 of the file name: Commons stores files under them. */
  hash: string
  author: string
  licence: string
}

export interface TemplePhoto extends CommonsFile {
  /** Width of the original upload, so we never ask for a thumbnail wider than the original. */
  width: number
}

export interface Chant extends CommonsFile {
  id: string
  title: string
  seconds: number
  /** True only when the recording was made at the temple itself. */
  templeRecording: boolean
}

export interface TempleMedia {
  photos: TemplePhoto[]
  chant?: string
}

const UPLOAD = 'https://upload.wikimedia.org/wikipedia/commons'

const path = (f: CommonsFile) => `${f.hash[0]}/${f.hash}/${encodeURIComponent(f.file)}`

export function commonsOriginal(f: CommonsFile): string {
  return `${UPLOAD}/${path(f)}`
}

/** Commons thumbnail at a standard width, or the original when it is narrower. */
export function commonsThumb(f: TemplePhoto, width: number): string {
  if (f.width <= width) return commonsOriginal(f)
  return `${UPLOAD}/thumb/${path(f)}/${width}px-${encodeURIComponent(f.file)}`
}

/** srcset with Commons' standard thumbnail widths that the original can fill. */
export function commonsSrcSet(f: TemplePhoto): string {
  const widths = [500, 960].filter((w) => w < f.width)
  const parts = widths.map((w) => `${commonsThumb(f, w)} ${w}w`)
  if (widths.length < 2) parts.push(`${commonsOriginal(f)} ${f.width}w`)
  return parts.join(', ')
}

/** MP3 copy that Commons makes of every Ogg upload, for browsers without Ogg Vorbis (Safari). */
export function commonsMp3(f: CommonsFile): string {
  return `${UPLOAD}/transcoded/${path(f)}/${encodeURIComponent(f.file)}.mp3`
}

export function commonsPage(f: CommonsFile): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.file)}`
}

const LICENCE_URLS: Record<string, string> = {
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  FAL: 'https://artlibre.org/licence/lal/en/',
  'GODL-India': 'https://data.gov.in/government-open-data-license-india',
}

/** The licence's own page, or the Commons file page for public-domain files. */
export function licenceUrl(f: CommonsFile): string {
  return LICENCE_URLS[f.licence] ?? commonsPage(f)
}

/** Free Art License reads better spelled out. */
export function licenceLabel(f: CommonsFile): string {
  return f.licence === 'FAL' ? 'Free Art License' : f.licence
}
