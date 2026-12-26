/**
 * Structured dress rules for the landing-page visualisation.
 * Every entry is derived ONLY from the temple's existing `dressCode` text in
 * temples.ts (reviewed against official sources). Where that text states no
 * prohibition, `notAllowed` stays empty — we never invent a rule. The full
 * sourced text is always one tap away in the temple sheet.
 */
export type Garment =
  | 'dhoti' | 'mundu' | 'setMundu' | 'saree' | 'halfSaree' | 'salwar'
  | 'kurtaPyjama' | 'formal' | 'modest' | 'black' | 'irumudi' | 'headCover'
  | 'warm' | 'trek' | 'scarf'
  | 'shorts' | 'sleeveless' | 'jeans' | 'tshirt' | 'beachwear' | 'western'
  | 'revealing' | 'shirt'

export interface DressRules {
  allowed: Garment[]
  notAllowed: Garment[]
}

export const DRESS_RULES: Record<string, DressRules> = {
  // Tirumala: men kurta-pyjama or shirt with veshti/dhoti — formal shirt + trousers is NOT accepted (founder correction 26 Dec, monthly Tirumala visitor).
  tirumala: { allowed: ['dhoti', 'kurtaPyjama', 'saree', 'halfSaree', 'salwar'], notAllowed: ['formal', 'shorts', 'sleeveless', 'revealing'] },
  ayodhya: { allowed: ['modest'], notAllowed: ['shorts', 'sleeveless'] },
  kashi: { allowed: ['modest', 'dhoti', 'kurtaPyjama'], notAllowed: ['shorts'] },
  mahakal: { allowed: ['dhoti', 'saree', 'salwar'], notAllowed: ['western'] },
  shirdi: { allowed: ['modest'], notAllowed: ['shorts'] },
  'vaishno-devi': { allowed: ['trek', 'warm'], notAllowed: ['shorts'] },
  sabarimala: { allowed: ['black', 'irumudi'], notAllowed: [] },
  somnath: { allowed: ['modest'], notAllowed: ['beachwear'] },
  jagannath: { allowed: ['modest'], notAllowed: ['shorts', 'sleeveless', 'western'] },
  rameswaram: { allowed: ['modest', 'dhoti'], notAllowed: [] },
  meenakshi: { allowed: ['dhoti', 'formal', 'saree', 'halfSaree', 'salwar'], notAllowed: ['shorts'] },
  padmanabhaswamy: { allowed: ['dhoti', 'mundu', 'saree'], notAllowed: ['salwar', 'jeans', 'shirt'] },
  guruvayur: { allowed: ['mundu', 'saree', 'setMundu'], notAllowed: ['jeans', 'tshirt', 'salwar'] },
  siddhivinayak: { allowed: ['modest'], notAllowed: [] },
  'kedarnath-badrinath': { allowed: ['warm', 'modest'], notAllowed: [] },
  'golden-temple': { allowed: ['headCover', 'modest'], notAllowed: [] },
  kamakhya: { allowed: ['modest'], notAllowed: ['revealing'] },
  'khatu-shyam': { allowed: ['modest', 'scarf'], notAllowed: [] },
  dwarka: { allowed: ['modest'], notAllowed: ['shorts'] },
  'banke-bihari': { allowed: ['modest'], notAllowed: ['shorts'] },
}

export function dressRulesFor(templeId: string): DressRules {
  return DRESS_RULES[templeId] ?? { allowed: ['modest'], notAllowed: [] }
}
