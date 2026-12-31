/**
 * A short temple bell over a tanpura-like drone, made in the browser with Web Audio.
 * Our own sound: no recording is copied and no file is downloaded. Plays only on a tap.
 * Each temple gets its own tonic, worked out from its id, so the bell differs gently.
 */
const TONICS = [130.81, 138.59, 146.83, 155.56, 164.81] // C3 to E3

export function tonicFor(templeId: string): number {
  let h = 0
  for (const ch of templeId) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return TONICS[h % TONICS.length]
}

/** Bell partials, as multiples of the strike note, with their loudness and decay in seconds. */
const BELL: ReadonlyArray<[number, number, number]> = [
  [1, 0.5, 4.5],
  [2.01, 0.28, 3.2],
  [2.76, 0.2, 2.6],
  [4.07, 0.12, 1.8],
  [5.43, 0.07, 1.2],
]

export const SOUND_SECONDS = 9

export interface SoundHandle {
  stop: () => void
}

type AudioCtor = typeof AudioContext

export function playTempleSound(templeId: string, onEnd?: () => void): SoundHandle | null {
  const Ctor: AudioCtor | undefined =
    typeof window === 'undefined' ? undefined : window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext
  if (!Ctor) return null
  const ctx = new Ctor()
  const now = ctx.currentTime
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, now)
  master.gain.exponentialRampToValueAtTime(0.6, now + 0.05)
  master.gain.setValueAtTime(0.6, now + SOUND_SECONDS - 1.5)
  master.gain.exponentialRampToValueAtTime(0.0001, now + SOUND_SECONDS)
  master.connect(ctx.destination)

  const tonic = tonicFor(templeId)

  // Drone: tonic (Sa), fifth (Pa) and the octave, softened by a low-pass filter.
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  const drone = ctx.createGain()
  drone.gain.value = 0.12
  filter.connect(drone).connect(master)
  const oscillators: OscillatorNode[] = []
  for (const [ratio, type] of [[1, 'sawtooth'], [1.5, 'sawtooth'], [2, 'triangle']] as const) {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.value = tonic * ratio
    osc.detune.value = (ratio - 1) * 3
    osc.connect(filter)
    osc.start(now)
    osc.stop(now + SOUND_SECONDS)
    oscillators.push(osc)
  }

  // Bell: struck twice, two octaves above the drone.
  const strike = tonic * 4
  for (const at of [0.2, 3.4]) {
    for (const [ratio, level, decay] of BELL) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = strike * ratio
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, now + at)
      g.gain.exponentialRampToValueAtTime(level * 0.5, now + at + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + decay)
      osc.connect(g).connect(master)
      osc.start(now + at)
      osc.stop(now + at + decay + 0.05)
      oscillators.push(osc)
    }
  }

  let done = false
  const finish = () => {
    if (done) return
    done = true
    void ctx.close().catch(() => undefined)
    onEnd?.()
  }
  const timer = window.setTimeout(finish, SOUND_SECONDS * 1000 + 100)
  return {
    stop: () => {
      window.clearTimeout(timer)
      for (const osc of oscillators) {
        try {
          osc.stop()
        } catch {
          /* already stopped */
        }
      }
      finish()
    },
  }
}
