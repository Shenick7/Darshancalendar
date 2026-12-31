/**
 * Simple, original line drawings of temple architecture STYLES (not of any one temple).
 * They make the pages warmer without photos, logos or deity images, and cost a few hundred
 * bytes each. Each temple gets the style most people would picture for its region.
 */
export type SketchStyle = 'gopuram' | 'kerala' | 'nagara' | 'hill' | 'dome' | 'hall'

export interface SketchChoice {
  style: SketchStyle
  /** Temples on the coast or a river island get a line of waves in front. */
  seaside?: boolean
}

export const TEMPLE_SKETCH: Record<string, SketchChoice> = {
  tirumala: { style: 'gopuram' },
  ayodhya: { style: 'nagara' },
  kashi: { style: 'nagara' },
  mahakal: { style: 'nagara' },
  shirdi: { style: 'hall' },
  'vaishno-devi': { style: 'hill' },
  sabarimala: { style: 'kerala' },
  somnath: { style: 'nagara', seaside: true },
  jagannath: { style: 'nagara', seaside: true },
  rameswaram: { style: 'gopuram', seaside: true },
  meenakshi: { style: 'gopuram' },
  padmanabhaswamy: { style: 'gopuram' },
  guruvayur: { style: 'kerala' },
  siddhivinayak: { style: 'hall' },
  'kedarnath-badrinath': { style: 'hill' },
  'golden-temple': { style: 'dome' },
  kamakhya: { style: 'nagara' },
  'khatu-shyam': { style: 'nagara' },
  dwarka: { style: 'nagara', seaside: true },
  'banke-bihari': { style: 'hall' },
  srisailam: { style: 'gopuram' },
  omkareshwar: { style: 'nagara', seaside: true },
  amarnath: { style: 'hill' },
  // Jain tirths (31 Dec 2026): hill tirths get the hill outline, the rest a shikhara.
  'palitana': { style: 'hill' },
  'girnar': { style: 'hill' },
  'shankheshwar': { style: 'nagara' },
  'taranga': { style: 'hill' },
  'mahudi': { style: 'nagara' },
  'ranakpur': { style: 'nagara' },
  'dilwara': { style: 'nagara' },
  'nakoda': { style: 'nagara' },
  'lodurva': { style: 'nagara' },
  'shri-mahavirji': { style: 'nagara' },
  'sammed-shikharji': { style: 'hill' },
  'pavapuri': { style: 'nagara' },
  'rajgir-kundalpur': { style: 'hill' },
  'hastinapur': { style: 'nagara' },
  'shravanabelagola': { style: 'hill' },
  'moodbidri': { style: 'hall' },
  'kulpakji': { style: 'nagara' },
  'kundalpur-mp': { style: 'hill' },
  'sonagiri': { style: 'hill' },
  'khajuraho-jain': { style: 'nagara' },
  'bawangaja': { style: 'hill' },
  'muktagiri': { style: 'hill' },
}

export function sketchFor(templeId: string): SketchChoice {
  return TEMPLE_SKETCH[templeId] ?? { style: 'nagara' }
}

/** One path layer of a drawing: `fill` areas are tinted, `line` paths are strokes only, `accent` is saffron. */
export interface SketchLayer {
  kind: 'fill' | 'line' | 'accent'
  d: string
}

/** Drawn on a 120 × 64 box, ground at y = 60. */
export const SKETCH_PATHS: Record<SketchStyle, SketchLayer[]> = {
  gopuram: [
    { kind: 'line', d: 'M8 60V52H36M84 52H112V60' },
    {
      kind: 'fill',
      d: 'M36 60V46H84V60ZM38 46L42 38H78L82 46ZM42 38L46 30H74L78 38ZM46 30L50 22H70L74 30ZM50 22L53 15H67L70 22ZM51 15Q60 6 69 15Z',
    },
    { kind: 'line', d: 'M55 60V52Q60 47 65 52V60M48 42H50M70 42H72M52 34H54M66 34H68M56 26H58M62 26H64' },
    { kind: 'accent', d: 'M54 11.5a1.4 1.4 0 1 0 0.01 0ZM60 9a1.4 1.4 0 1 0 0.01 0ZM66 11.5a1.4 1.4 0 1 0 0.01 0Z' },
  ],
  kerala: [
    { kind: 'fill', d: 'M28 60V42H92V60ZM18 42L36 30H84L102 42ZM34 30L47 20H73L86 30Z' },
    { kind: 'line', d: 'M54 60V48H66V60M36 48V56M84 48V56M60 20V13M108 60V30M104 34H112M104 40H112M104 46H112M104 52H112' },
    { kind: 'accent', d: 'M60 9.5c1.3 1.5 2 2.6 2 3.5a2 2 0 0 1-4 0c0-0.9 0.7-2 2-3.5ZM108 24c1.3 1.5 2 2.6 2 3.5a2 2 0 0 1-4 0c0-0.9 0.7-2 2-3.5Z' },
  ],
  nagara: [
    { kind: 'fill', d: 'M30 60V54H90V60ZM42 54V42H78V54ZM44 42C44 26 52 14 60 12C68 14 76 26 76 42ZM24 54V47H42V54ZM22 47L33 39L44 47Z' },
    { kind: 'line', d: 'M46 34H74M49 26H71M53 19H67M56 54V48Q60 44 64 48V54M29 54V49M37 54V49M60 10V2' },
    { kind: 'accent', d: 'M56 11.5Q60 9.5 64 11.5Q60 13.5 56 11.5ZM60 2L68 4L60 6Z' },
  ],
  hill: [
    { kind: 'fill', d: 'M2 60L30 32L42 42L62 18L86 44L98 35L118 60Z' },
    { kind: 'line', d: 'M38 60L52 52L46 45L57 37L54 31M24 46L30 40L34 44M90 46L97 40L104 48' },
    { kind: 'fill', d: 'M57 25V20H67V25ZM58 20Q62 12 66 20Z' },
    { kind: 'accent', d: 'M62 13V6M62 6L68 8L62 10Z' },
  ],
  dome: [
    { kind: 'line', d: 'M6 56Q11 54 16 56T26 56T36 56M84 56Q89 54 94 56T104 56T114 56M10 60Q15 58 20 60T30 60M90 60Q95 58 100 60T110 60M14 49H34M18 49V53M26 49V53' },
    { kind: 'fill', d: 'M34 54V46H86V54ZM40 46V34H80V46ZM48 34C48 22 72 22 72 34ZM37 34Q40.5 28 44 34ZM76 34Q79.5 28 83 34Z' },
    { kind: 'line', d: 'M46 46V40Q48 37 50 40V46M58 46V40Q60 37 62 40V46M70 46V40Q72 37 74 40V46M60 24V17M40.5 29V26M79.5 29V26' },
    { kind: 'accent', d: 'M57 17Q60 14 63 17Z' },
  ],
  hall: [
    { kind: 'fill', d: 'M28 60V34H92V60ZM26 34V30H94V34ZM50 30C50 20 70 20 70 30Z' },
    { kind: 'line', d: 'M36 60V48Q40 43 44 48V60M54 60V46Q60 40 66 46V60M76 60V48Q80 43 84 48V60M60 21V14M32 40H88' },
    { kind: 'accent', d: 'M60 8L66 10L60 12ZM60 8V14' },
  ],
}

/** Coastal waves drawn in front of the ground line. */
export const SEASIDE_PATH = 'M2 62Q7 59.5 12 62T22 62T32 62T42 62M78 62Q83 59.5 88 62T98 62T108 62T118 62'
export const GROUND_PATH = 'M2 60H118'
