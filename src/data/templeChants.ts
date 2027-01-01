/** Per-temple chants generated for DarshanSlot. Golden Temple has no audio on purpose. */

export interface TempleChant {
  id: string
  chant: string
  chantNative: string
  /** BCP 47 tag for the native-script line. */
  lang: string
}

export const TEMPLE_CHANTS: Record<string, TempleChant> = {
  "tirumala": { id: "tirumala", chant: "Om Namo Venkatesaya, Govinda Govinda", chantNative: "ఓం నమో వేంకటేశాయ, గోవిందా గోవిందా", lang: "te" },
  "ayodhya": { id: "ayodhya", chant: "Shri Ram Jai Ram Jai Jai Ram", chantNative: "श्री राम जय राम जय जय राम", lang: "hi" },
  "kashi": { id: "kashi", chant: "Om Namah Shivaya, Har Har Mahadev", chantNative: "ॐ नमः शिवाय, हर हर महादेव", lang: "hi" },
  "mahakal": { id: "mahakal", chant: "Jai Shri Mahakal, Om Namah Shivaya", chantNative: "जय श्री महाकाल, ॐ नमः शिवाय", lang: "hi" },
  "shirdi": { id: "shirdi", chant: "Om Sai Ram", chantNative: "ॐ साईं राम", lang: "hi" },
  "vaishno-devi": { id: "vaishno-devi", chant: "Jai Mata Di", chantNative: "जय माता दी", lang: "hi" },
  "sabarimala": { id: "sabarimala", chant: "Swamiye Saranam Ayyappa", chantNative: "സ്വാമിയേ ശരണം അയ്യപ്പാ", lang: "ml" },
  "somnath": { id: "somnath", chant: "Om Namah Shivaya", chantNative: "ॐ नमः शिवाय", lang: "hi" },
  "jagannath": { id: "jagannath", chant: "Jai Jagannath", chantNative: "ଜୟ ଜଗନ୍ନାଥ", lang: "or" },
  "rameswaram": { id: "rameswaram", chant: "Om Namah Shivaya", chantNative: "ௐ நமஶ்ஶிவாய / ஓம் நம சிவாய", lang: "ta" },
  "meenakshi": { id: "meenakshi", chant: "Om Meenakshi Devyai Namah", chantNative: "ஓம் மீனாக்ஷி தேவ்யை நமஹ", lang: "ta" },
  "padmanabhaswamy": { id: "padmanabhaswamy", chant: "Om Namo Narayanaya, Narayanaya Namah", chantNative: "ഓം നമോ നാരായണായ, നാരായണായ നമഃ", lang: "ml" },
  "guruvayur": { id: "guruvayur", chant: "Om Namo Narayanaya, Narayanaya Namah", chantNative: "ഓം നമോ നാരായണായ, നാരായണായ നമഃ", lang: "ml" },
  "siddhivinayak": { id: "siddhivinayak", chant: "Om Gam Ganapataye Namah, Ganpati Bappa Morya", chantNative: "ॐ गं गणपतये नमः, गणपति बप्पा मोरया", lang: "hi" },
  "kedarnath-badrinath": { id: "kedarnath-badrinath", chant: "Jai Shri Kedar, Om Namah Shivaya, Jai Badri Vishal, Om Namo Narayanaya", chantNative: "जय श्री केदार, ॐ नमः शिवाय, जय बद्रीविशाल, ॐ नमो नारायणाय", lang: "hi" },
  "kamakhya": { id: "kamakhya", chant: "Jai Maa Kamakhya", chantNative: "জয় মা কামাখ্যা", lang: "as" },
  "khatu-shyam": { id: "khatu-shyam", chant: "Jai Shri Shyam, Khatu Shyam Ki Jai", chantNative: "जय श्री श्याम, खाटू श्याम की जय", lang: "hi" },
  "dwarka": { id: "dwarka", chant: "Hare Krishna Hare Krishna Krishna Krishna Hare Hare", chantNative: "હરે કૃષ્ણ હરે કૃષ્ણ કૃષ્ણ કૃષ્ણ હરે હરે", lang: "gu" },
  "banke-bihari": { id: "banke-bihari", chant: "Radhe Radhe, Radhe Shyam", chantNative: "राधे राधे, राधे श्याम", lang: "hi" },
  "srisailam": { id: "srisailam", chant: "Om Namah Shivaya, Om Sri Mallikarjunaya Namah", chantNative: "ఓం నమః శివాయ, ఓం శ్రీ మల్లికార్జునాయ నమః", lang: "te" },
  "omkareshwar": { id: "omkareshwar", chant: "Om Namah Shivaya", chantNative: "ॐ नमः शिवाय", lang: "hi" },
  "amarnath": { id: "amarnath", chant: "Bam Bam Bhole, Om Namah Shivaya", chantNative: "बम बम भोले, ॐ नमः शिवाय", lang: "hi" },
}

export function templeChantFor(templeId: string): TempleChant | undefined {
  return TEMPLE_CHANTS[templeId]
}

export function chantAudioSrc(templeId: string): { mp3: string } | undefined {
  if (!TEMPLE_CHANTS[templeId]) return undefined
  // New file names bypass the old chants cached by browsers and the service worker.
  return { mp3: `/audio/${templeId}-shenick.mp3` }
}
