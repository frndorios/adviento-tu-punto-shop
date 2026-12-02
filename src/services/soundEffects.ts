/**
 * Delicate Web Audio API festive sound effects (zero external MP3 downloads, instant on iOS/Android tap).
 */

const LS_MUTED_KEY = 'adviento_sound_muted_v1'

let sharedCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return null
  if (!sharedCtx) {
    sharedCtx = new AudioCtx()
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

export function isSoundMuted(): boolean {
  try {
    return localStorage.getItem(LS_MUTED_KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundMuted(muted: boolean) {
  try {
    localStorage.setItem(LS_MUTED_KEY, muted ? '1' : '0')
  } catch {
    // ignore storage errors
  }
}

function playBellNote(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain: number,
) {
  const now = ctx.currentTime + startOffsetSec
  const osc = ctx.createOscillator()
  const overtone = ctx.createOscillator()
  const gain = ctx.createGain()
  const overtoneGain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)

  // Soft celesta-like harmonic shimmer
  overtone.type = 'triangle'
  overtone.frequency.setValueAtTime(freq * 2, now)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec)

  overtoneGain.gain.setValueAtTime(0.0001, now)
  overtoneGain.gain.exponentialRampToValueAtTime(peakGain * 0.22, now + 0.012)
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.6)

  osc.connect(gain)
  overtone.connect(overtoneGain)
  overtoneGain.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  overtone.start(now)
  osc.stop(now + durationSec + 0.02)
  overtone.stop(now + durationSec + 0.02)
}

/** Warm festive arpeggio when unwrapping the initial gift/envelope/door */
export function playUnwrapChime() {
  if (isSoundMuted()) return
  const ctx = getAudioContext()
  if (!ctx) return
  const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
  notes.forEach((f, idx) => playBellNote(ctx, f, idx * 0.075, 0.75, 0.065))
}

/** Delicate bell sparkle when swinging open an advent door (grander on Day 24) */
export function playDoorOpenChime(isStar = false) {
  if (isSoundMuted()) return
  const ctx = getAudioContext()
  if (!ctx) return
  if (isStar) {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51] // C5 E5 G5 B5 C6 E6
    notes.forEach((f, idx) => playBellNote(ctx, f, idx * 0.065, 1.05, 0.075))
  } else {
    playBellNote(ctx, 783.99, 0, 0.45, 0.06) // G5
    playBellNote(ctx, 1046.5, 0.08, 0.6, 0.065) // C6
  }
}

/** Soft muted wooden tap when trying a locked future door */
export function playLockedTap() {
  if (isSoundMuted()) return
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(195, now)
  osc.frequency.exponentialRampToValueAtTime(125, now + 0.08)
  gain.gain.setValueAtTime(0.055, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.1)
}
