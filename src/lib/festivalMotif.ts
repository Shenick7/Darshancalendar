/** Which original drawing each festival season gets. Anything not listed gets the marigold garland. */
export type FestivalMotif = 'jyothi' | 'shivaratri' | 'holi' | 'sankranti' | 'harvest' | 'diyas' | 'wheel' | 'garland'

const MOTIF_BY_FESTIVAL: Record<string, FestivalMotif> = {
  sabarimalaReopen: 'jyothi',
  makaravilakku: 'jyothi',
  srisailamSankranti: 'sankranti',
  mahaShivaratri: 'shivaratri',
  holi: 'holi',
  vaisakhi: 'harvest',
  diwali: 'diyas',
  rathYatra: 'wheel',
}

export function motifFor(festivalId: string): FestivalMotif {
  return MOTIF_BY_FESTIVAL[festivalId] ?? 'garland'
}
