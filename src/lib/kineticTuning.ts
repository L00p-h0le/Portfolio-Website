/**
 * Live settings for the hero name animation, edited from the tuning panel
 * (components/KineticTuner.tsx).
 *
 * Temporary: once the values are chosen, bake them into DEFAULT_TUNING and
 * remove the panel, this store's persistence and the `?tune` switch.
 */
import type { EngineParams } from './kineticText'

export interface Tuning extends EngineParams {
  /** 'ltr' as in the prototype (in from the left), or 'rtl' (in from the right). */
  direction: 'ltr' | 'rtl'
  /** Collision flash strength, 0..1 (prototype: 0.85). */
  flash: number
  /** Ripple ring opacity, 0..1 (prototype: 1). */
  ringOpacity: number
  /** Elastic strings drawn between neighbours (prototype: on). */
  strings: boolean
  /** Run the physics at the prototype's letter size, so it squishes and bounces the same relative to the letters. */
  refScale: boolean
  /** Join the two lines into one chain, as the prototype's one-line name is. */
  linkLines: boolean
  /** Letters react to hover, tap and drag once settled. */
  interactive: boolean
  /** Playback speed while tuning (prototype's slow motion: 0.35). */
  timeScale: number
  paused: boolean
}

/** Chosen while tuning (2026-12-14): the "Gentle Ripple" physics, in from the right. */
export const DEFAULT_TUNING: Tuning = {
  bounciness: 0.54,
  stringiness: 0.64,
  squish: 0.48,
  slideSpeed: 0.46,
  direction: 'rtl',
  offscreenStart: true,
  flash: 0.85,
  maxRings: 2,
  ringMinImpact: 0.32,
  ringOpacity: 0.25,
  strings: false,
  calm: 0.05,
  refScale: true,
  linkLines: true,
  interactive: true,
  timeScale: 1,
  paused: false,
}

const KEY = 'kinetic-tuning'

/** The panel shows in development, or anywhere with `?tune` in the URL. */
export const tunerEnabled =
  typeof window !== 'undefined' && (import.meta.env.DEV || new URLSearchParams(location.search).has('tune'))

function load(): Tuning {
  if (!tunerEnabled) return { ...DEFAULT_TUNING }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Tuning>
    return { ...DEFAULT_TUNING, ...saved, paused: false }
  } catch {
    return { ...DEFAULT_TUNING }
  }
}

let current = load()
type Listener = (replay: boolean) => void
const listeners = new Set<Listener>()

export const getTuning = () => current

/** Change settings; `replay` restarts the entrance with them. */
export function setTuning(patch: Partial<Tuning>, replay = false) {
  current = { ...current, ...patch }
  if (tunerEnabled) {
    const { paused: _paused, ...keep } = current
    localStorage.setItem(KEY, JSON.stringify(keep))
  }
  listeners.forEach((fn) => fn(replay))
}

export const replayEntrance = () => setTuning({ paused: false }, true)

export function resetTuning() {
  current = { ...DEFAULT_TUNING }
  if (tunerEnabled) localStorage.removeItem(KEY)
  listeners.forEach((fn) => fn(true))
}

export function subscribeTuning(fn: Listener) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}
