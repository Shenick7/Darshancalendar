/** Which sound the Play button makes where a temple has a chant. Remembered on this device. */
export type SoundChoice = 'chant' | 'bell'

const KEY = 'darshan-sound'
export const SOUND_CHOICE_EVENT = 'darshan-sound-choice'

export function readSoundChoice(): SoundChoice {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === 'bell' ? 'bell' : 'chant'
  } catch {
    return 'chant'
  }
}

export function writeSoundChoice(choice: SoundChoice): void {
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    // Private mode: the choice lasts only for this visit.
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SOUND_CHOICE_EVENT))
}
