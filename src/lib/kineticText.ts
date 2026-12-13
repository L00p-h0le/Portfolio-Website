/**
 * Spring-mass-damper and elastic-collision engine for bouncy, squishy kinetic
 * type: a port of the kinetic-hero prototype (kineticTextEngine.ts), with the
 * same maths and constants.
 *
 * The engine thinks in "launch space": letters fly towards +x, the leading
 * letter hits a soft cushion just past its spot and rebounds, and the letters
 * behind slam into it pair by pair. The DOM driver (kineticName.ts) can mirror
 * x so the name comes in from the right instead.
 *
 * Additions to the prototype, all tunable and off or at the prototype's values
 * when set so: `maxRings` and `ringMinImpact` limit the ripple rings, `calm`
 * adds damping a while after each kick, and `offscreenStart` launches every
 * letter from out of view. The prototype's name sits on one line, so all its
 * letters form one chain; `bridges` join the end of one line to the start of
 * the next the same way, with the prototype's looser word-gap string. Lines
 * also collide vertically, so a line that climbs (collisions hop letters up)
 * pushes the line above instead of passing through it. And the stage edges are
 * soft walls (the prototype's rebound cushion, on every side): a letter pushed
 * or flung into an edge squashes against it and bounces back instead of
 * leaving the screen. Walls hold a letter only once it has come into view.
 */

export interface GlyphMetric {
  /** Line the glyph sits on; strings and collisions only join glyphs on the same line. */
  lineIndex: number
  /** Centre of the glyph at rest, in launch space. */
  restX: number
  restY: number
  width: number
  height: number
}

export interface PhysicsParams {
  /** 0..1: restitution and spring underdamping (higher = bouncier). */
  bounciness: number
  /** 0..1: stiffness of the strings between neighbours. */
  stringiness: number
  /** 0..1: squash and stretch on impact. */
  squish: number
  /** 0..1: launch momentum. */
  slideSpeed: number
}

export interface EngineParams extends PhysicsParams {
  /** Most ripple rings alive at once (prototype: 14). */
  maxRings: number
  /** Weakest impact, 0..1, that still draws a ring (prototype: about 0.15). */
  ringMinImpact: number
  /** Extra damping ratio ramped in after each kick (prototype: 0). */
  calm: number
  /** Start every letter out of view (prototype: false). */
  offscreenStart: boolean
}

export type PresetId = 'bouncy-string' | 'rubber-taffy' | 'pinball-snap' | 'gentle-ripple'

export const PHYSICS_PRESETS: { id: PresetId; label: string; params: PhysicsParams }[] = [
  { id: 'bouncy-string', label: 'Bouncy String', params: { bounciness: 0.8, stringiness: 0.74, squish: 0.78, slideSpeed: 0.66 } },
  { id: 'rubber-taffy', label: 'Rubber Taffy', params: { bounciness: 0.66, stringiness: 0.94, squish: 0.96, slideSpeed: 0.56 } },
  { id: 'pinball-snap', label: 'Pinball Snap', params: { bounciness: 0.92, stringiness: 0.48, squish: 0.7, slideSpeed: 0.88 } },
  { id: 'gentle-ripple', label: 'Gentle Ripple', params: { bounciness: 0.54, stringiness: 0.64, squish: 0.48, slideSpeed: 0.46 } },
]

export interface GlyphBody {
  lineIndex: number
  restX: number
  restY: number
  width: number
  height: number
  mass: number
  x: number
  y: number
  vx: number
  vy: number
  /** Squash spring: 0 = rest, negative = squashed flat, positive = stretched. */
  squishQ: number
  squishV: number
  scaleX: number
  scaleY: number
  skewX: number
  rotation: number
  /** Collision flash, 0..1. */
  impactGlow: number
  /** Held by the pointer. */
  pinned: boolean
  /** Inside the walls; set once the letter has come into view. */
  walled: boolean
}

export interface StringLink {
  left: number
  right: number
  restDist: number
  /** Rest height difference (non-zero only for bridges between lines). */
  restDy: number
  minDist: number
  /** Bridges between lines: looser (the prototype's word gap) and never collide. */
  bridge: boolean
  /** Positive when stretched, negative when compressed. */
  strain: number
  /** Vertical bow of the string, px. */
  sagY: number
}

export interface ImpactEvent {
  x: number
  y: number
  intensity: number
  age: number
  duration: number
  maxRadius: number
}

interface WavePulse {
  target: number
  delay: number
  direction: -1 | 1
  amplitude: number
}

export interface SimulationState {
  bodies: GlyphBody[]
  links: StringLink[]
  impacts: ImpactEvent[]
  wavePulses: WavePulse[]
  stageWidth: number
  elapsed: number
  /** Seconds since the last launch or kick; drives `calm`. */
  sinceKick: number
  isSettled: boolean
  /** Per line: the x the leading glyph's front edge rebounds from. */
  cushion: Record<number, number>
  multiLine: boolean
  /** Body indices per line, top line first. */
  rows: number[][]
  /** Visible area letters are kept inside, in launch space. */
  walls: { left: number; right: number; top: number; bottom: number } | null
}

/** Ripple ring slots the driver draws (the prototype's limit). */
export const RING_SLOTS = 14
const MAX_SUBSTEP = 1 / 240
const MAX_FRAME_DT = 0.05
/** `calm` ramps in from CALM_DELAY to CALM_DELAY + CALM_RAMP seconds after a kick. */
const CALM_DELAY = 0.6
const CALM_RAMP = 0.7

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

/**
 * Bodies must come in launch order: grouped by line, ascending x within a line.
 * `bridges` are extra [a, b] body pairs joined by a string across lines.
 */
export function createSimulationState(
  metrics: GlyphMetric[],
  stageWidth: number,
  params: EngineParams,
  bridges: [number, number][] = [],
): SimulationState {
  const bodies: GlyphBody[] = metrics.map((m) => ({
    lineIndex: m.lineIndex,
    restX: m.restX,
    restY: m.restY,
    width: Math.max(m.width, 10),
    height: Math.max(m.height, 24),
    // Wider letters are a little heavier.
    mass: clamp(m.width / 44, 0.65, 1.55),
    x: m.restX,
    y: m.restY,
    vx: 0,
    vy: 0,
    squishQ: 0,
    squishV: 0,
    scaleX: 1,
    scaleY: 1,
    skewX: 0,
    rotation: 0,
    impactGlow: 0,
    pinned: false,
    walled: true,
  }))

  const links: StringLink[] = []
  const cushion: Record<number, number> = {}
  const width = Math.max(stageWidth, 300)
  const lines = new Map<number, number[]>()
  bodies.forEach((b, i) => lines.set(b.lineIndex, [...(lines.get(b.lineIndex) ?? []), i]))

  for (const [line, idx] of lines) {
    let maxRight = 0
    idx.forEach((cur, k) => {
      const a = bodies[cur]
      maxRight = Math.max(maxRight, a.restX + a.width / 2)
      const next = idx[k + 1]
      if (next === undefined) return
      const b = bodies[next]
      const restDist = Math.max(4, b.restX - a.restX)
      links.push({
        left: cur,
        right: next,
        restDist,
        restDy: 0,
        minDist: Math.min(restDist * 0.96, (a.width + b.width) * 0.44),
        bridge: false,
        strain: 0,
        sagY: 0,
      })
    })
    // The rebound cushion sits a little past the line's end but inside the stage.
    const margin = width < 520 ? 18 : 40
    const maxAllowed = Math.max(maxRight + 14, width - margin)
    cushion[line] = Math.min(maxRight + Math.min(width * 0.13, 145), maxAllowed)
  }
  for (const [l, r] of bridges) {
    const a = bodies[l]
    const b = bodies[r]
    if (!a || !b) continue
    links.push({ left: l, right: r, restDist: b.restX - a.restX, restDy: b.restY - a.restY, minDist: 0, bridge: true, strain: 0, sagY: 0 })
  }

  const state: SimulationState = {
    bodies,
    links,
    impacts: [],
    wavePulses: [],
    stageWidth: width,
    elapsed: 0,
    sinceKick: 0,
    isSettled: false,
    cushion,
    multiLine: lines.size > 1,
    rows: [...lines.entries()].sort(([a], [b]) => a - b).map(([, idx]) => idx),
    walls: null,
  }
  triggerEntrance(state, params)
  return state
}

/**
 * Launch every glyph forward from behind its spot. Trailing glyphs start
 * further back (an accordion spread) and faster, so they slam into the leaders
 * as those rebound off the cushion.
 */
export function triggerEntrance(state: SimulationState, params: EngineParams): void {
  const { bodies, stageWidth } = state
  const lines = new Map<number, GlyphBody[]>()
  for (const b of bodies) lines.set(b.lineIndex, [...(lines.get(b.lineIndex) ?? []), b])

  const widthScale = clamp(stageWidth / 1200, 0.42, 1.15)
  const speedFactor = (0.58 + params.slideSpeed * 0.72) * Math.sqrt(widthScale)
  const multi = lines.size > 1

  for (const [line, list] of lines) {
    const count = list.length
    const lineDelay = line * 120 * widthScale
    const lead = list[count - 1]
    let baseShift = Math.max(stageWidth * 0.68, 260)
    if (params.offscreenStart) baseShift = Math.max(baseShift, lead.restX + lead.width * 0.6)
    list.forEach((b, i) => {
      // t = 0 for the trailing glyph, 1 for the leading one.
      const t = count > 1 ? i / (count - 1) : 0.5
      const spread = (1 - t) * (110 + params.stringiness * 95) * widthScale
      b.x = b.restX - baseShift - lineDelay - spread
      b.y = b.restY - Math.sin(t * Math.PI) * (multi ? 7 : 14)
      b.vx = (1120 + (1 - t) * 460) * speedFactor
      b.vy = (t - 0.5) * (multi ? 18 : 38)
      // Slight stretch and forward lean while flying.
      b.squishQ = 0.12 * params.squish
      b.squishV = 0
      b.scaleX = 1 + b.squishQ
      b.scaleY = Math.pow(1 / b.scaleX, 0.82)
      b.skewX = -8.5 * params.slideSpeed
      b.rotation = 0
      b.impactGlow = 0
      b.pinned = false
      b.walled = false
    })
  }
  for (const l of state.links) l.strain = l.sagY = 0
  state.elapsed = 0
  state.sinceKick = 0
  state.impacts = []
  state.wavePulses = []
  state.isSettled = false
}

/** Put every glyph exactly at rest. */
export function snapToRest(state: SimulationState): void {
  for (const b of state.bodies) {
    b.x = b.restX
    b.y = b.restY
    b.vx = b.vy = b.squishQ = b.squishV = b.skewX = b.rotation = b.impactGlow = 0
    b.scaleX = b.scaleY = 1
    b.pinned = false
    b.walled = true
  }
  for (const l of state.links) l.strain = l.sagY = 0
  state.impacts = []
  state.wavePulses = []
  state.isSettled = true
}

/** A ring at the contact point and a decaying wave of nudges through the neighbours. */
function spawnRipple(
  state: SimulationState,
  params: EngineParams,
  left: number,
  right: number,
  x: number,
  y: number,
  intensity: number,
) {
  const tooClose = state.impacts.some((e) => e.age < 0.075 && Math.hypot(e.x - x, e.y - y) < 28)
  const maxRings = clamp(Math.round(params.maxRings), 0, RING_SLOTS)
  if (!tooClose && maxRings > 0 && intensity >= params.ringMinImpact) {
    const scale = state.multiLine ? 0.68 : 1
    if (state.impacts.length >= maxRings) state.impacts.shift()
    state.impacts.push({ x, y, intensity, age: 0, duration: 0.62 + intensity * 0.24, maxRadius: (56 + intensity * 68) * scale })
  }

  const line = state.bodies[left]?.lineIndex
  if (line === undefined || state.wavePulses.length > 48) return
  for (let hop = 1; hop <= 4; hop++) {
    const amplitude = intensity * Math.pow(0.68, hop)
    if (amplitude < 0.08) break
    const delay = hop * 0.036
    const l = left - hop
    if (l >= 0 && state.bodies[l].lineIndex === line) state.wavePulses.push({ target: l, delay, direction: -1, amplitude })
    const r = right + hop
    if (r < state.bodies.length && state.bodies[r].lineIndex === line) {
      state.wavePulses.push({ target: r, delay, direction: 1, amplitude })
    }
  }
}

/** Kick one glyph (hover, tap). */
export function nudgeGlyph(
  state: SimulationState,
  params: EngineParams,
  i: number,
  impulseVx: number,
  impulseVy = -140,
  squishKick = -2.4,
) {
  const b = state.bodies[i]
  if (!b) return
  b.vx += impulseVx
  b.vy += impulseVy
  b.squishV += squishKick
  b.impactGlow = Math.min(1, b.impactGlow + 0.65)
  state.sinceKick = Math.min(state.sinceKick, CALM_DELAY * 0.6)
  spawnRipple(state, params, i, i, b.x, b.y, clamp(Math.abs(impulseVx) / 900, 0.3, 0.95))
  state.isSettled = false
}

export function setGlyphDrag(state: SimulationState, i: number, x: number, y: number) {
  const b = state.bodies[i]
  if (!b) return
  b.pinned = true
  const dx = x - b.x
  b.vx = dx * 28
  b.vy = (y - b.y) * 28
  b.x = x
  b.y = y
  // Pulling stretches the glyph a little.
  b.squishQ = clamp(b.squishQ + Math.abs(dx) * 0.002, -0.22, 0.25)
  state.isSettled = false
}

export function releaseGlyphDrag(state: SimulationState, i: number, throwVx = 0, throwVy = 0) {
  const b = state.bodies[i]
  if (!b) return
  b.pinned = false
  b.vx = clamp(b.vx * 0.35 + throwVx, -2800, 2800)
  b.vy = clamp(b.vy * 0.35 + throwVy, -1200, 1200)
  state.sinceKick = 0
  state.isSettled = false
}

/** Advance by `frameDt` seconds in fixed substeps. */
export function stepSimulation(state: SimulationState, frameDt: number, params: EngineParams): void {
  const total = clamp(frameDt, 0, MAX_FRAME_DT)
  if (total <= 0 || !state.bodies.length) return
  const steps = Math.max(1, Math.ceil(total / MAX_SUBSTEP))
  const dt = total / steps

  // Anchor spring to each glyph's spot; bouncier means less damping.
  const anchorK = 19 + params.slideSpeed * 14
  const anchorC = 2 * (0.36 - params.bounciness * 0.21) * Math.sqrt(anchorK)
  const anchorKY = 78
  const anchorCY = 2 * (0.36 - params.bounciness * 0.14) * Math.sqrt(anchorKY)
  // Strings between neighbours.
  const stringK = 10 + params.stringiness * 52
  const stringC = 0.9 + params.stringiness * 1.9
  // Glyph-to-glyph restitution.
  const restitution = 0.52 + params.bounciness * 0.44
  // Squash spring: a rubbery wobble each collision kicks.
  const squishK = 165 + (1 - params.squish) * 110
  const squishC = 2 * (0.22 - params.bounciness * 0.06) * Math.sqrt(squishK)
  const squishGain = 0.0052 + params.squish * 0.0088

  const { bodies, links, cushion, multiLine } = state
  const maxUpVy = multiLine ? -160 : -290

  for (let s = 0; s < steps; s++) {
    state.elapsed += dt
    state.sinceKick += dt
    const calm = params.calm * clamp((state.sinceKick - CALM_DELAY) / CALM_RAMP, 0, 1)
    const calmC = 2 * calm * Math.sqrt(anchorK)
    const calmCY = 2 * calm * Math.sqrt(anchorKY)
    const calmSquish = 2 * calm * Math.sqrt(squishK)

    // 1. Anchors, plus the soft rebound cushion past the end of each line.
    for (const b of bodies) {
      if (b.pinned) continue
      let fx = -anchorK * (b.x - b.restX) - (anchorC + calmC) * b.vx
      const fy = -anchorKY * (b.y - b.restY) - (anchorCY + calmCY) * b.vy
      const wall = cushion[b.lineIndex]
      if (wall !== undefined && b.x + b.width / 2 > wall) {
        fx -= (175 + params.bounciness * 115) * (b.x + b.width / 2 - wall)
        if (b.vx > 0) {
          const hit = b.vx
          b.vx = -hit * (0.58 + params.bounciness * 0.34)
          b.squishV -= clamp(hit * squishGain * 0.95, 0, 12)
          b.vy -= clamp(hit * (multiLine ? 0.04 : 0.075), 0, multiLine ? 65 : 115)
          b.impactGlow = Math.min(1, b.impactGlow + 0.55)
        }
      }
      b.vx += (fx / b.mass) * dt
      b.vy += (fy / b.mass) * dt
    }

    // 2. Strings between neighbours.
    for (const link of links) {
      const a = bodies[link.left]
      const b = bodies[link.right]
      const stretch = b.x - a.x - link.restDist
      // The prototype's word gaps are looser so words can bunch and snap apart.
      const gapScale = link.bridge ? 0.55 : 1
      const f = (stringK * stretch + stringC * (b.vx - a.vx)) * gapScale
      if (!a.pinned) a.vx += (f / a.mass) * dt
      if (!b.pinned) b.vx -= (f / b.mass) * dt
      const fy = (stringK * 0.32 * (b.y - a.y - link.restDy) + stringC * 0.4 * (b.vy - a.vy)) * gapScale
      if (!a.pinned) a.vy += (fy / a.mass) * dt
      if (!b.pinned) b.vy -= (fy / b.mass) * dt
      // A hard pull stretches both glyphs a little, like taffy.
      if (stretch > 6 && params.stringiness > 0.2) {
        const pull = clamp((stretch - 6) * 0.016 * params.stringiness * params.squish, 0, 3.2)
        a.squishV += pull * dt * 16
        b.squishV += pull * dt * 16
      }
      link.strain = clamp(stretch / Math.max(Math.abs(link.restDist), 18), -1.2, 2.5)
      // Slack strings bow down; taut ones snap straight.
      const sag = stretch < 0 ? Math.min(26, -stretch * 0.42) : Math.max(-4, -stretch * 0.03)
      link.sagY += (sag - link.sagY) * Math.min(1, dt * 16)
    }

    // 3. Integrate.
    for (const b of bodies) {
      if (b.pinned) continue
      b.x += b.vx * dt
      b.y += b.vy * dt
    }

    // 4. Collisions between neighbours: separate, bounce, squash, hop, ripple.
    for (const link of links) {
      if (link.bridge) continue
      const a = bodies[link.left]
      const b = bodies[link.right]
      const dist = b.x - a.x
      if (dist >= link.minDist) continue
      const invA = a.pinned ? 0 : 1 / a.mass
      const invB = b.pinned ? 0 : 1 / b.mass
      const invSum = invA + invB
      if (invSum <= 0) continue
      const correction = ((link.minDist - dist) * 0.82) / invSum
      a.x -= correction * invA
      b.x += correction * invB

      const relVx = b.vx - a.vx
      if (relVx >= -8) continue
      const speed = -relVx
      const impulse = (-(1 + restitution) * relVx) / invSum
      a.vx -= impulse * invA
      b.vx += impulse * invB

      const kick = clamp(speed * squishGain, 0.4, 14)
      a.squishV -= kick / Math.sqrt(a.mass)
      b.squishV -= kick / Math.sqrt(b.mass)

      const hop = clamp(speed * (multiLine ? 0.032 : 0.055) * (0.5 + params.bounciness * 0.65), 0, multiLine ? 44 : 78)
      if (!a.pinned) a.vy = Math.max(maxUpVy, a.vy - hop * 0.8)
      if (!b.pinned) b.vy = Math.max(maxUpVy, b.vy - hop)

      const strength = clamp(speed / 760, 0.15, 1)
      a.impactGlow = Math.min(1, a.impactGlow + strength * 0.9)
      b.impactGlow = Math.min(1, b.impactGlow + strength * 0.9)
      if (speed > 110) spawnRipple(state, params, link.left, link.right, (a.x + b.x) / 2, (a.y + b.y) / 2, strength)
    }

    // 4a. Lines collide vertically: a letter can't rise into a letter of the
    // line above that it overlaps; the two bounce apart instead.
    for (let r = 0; r + 1 < state.rows.length; r++) {
      const upper = state.rows[r]
      const lower = state.rows[r + 1]
      const gap = bodies[lower[0]].restY - bodies[upper[0]].restY
      for (const ui of upper) {
        const a = bodies[ui]
        for (const li of lower) {
          const b = bodies[li]
          // Any horizontal overlap of the two letters' boxes counts.
          if (Math.abs(a.x - b.x) >= (a.width + b.width) / 2) continue
          const overlap = gap - (b.y - a.y)
          if (overlap <= 0) continue
          const invA = a.pinned ? 0 : 1 / a.mass
          const invB = b.pinned ? 0 : 1 / b.mass
          const invSum = invA + invB
          if (invSum <= 0) continue
          const correction = (overlap * 0.82) / invSum
          a.y -= correction * invA
          b.y += correction * invB
          const relVy = b.vy - a.vy
          if (relVy >= 0) continue
          const impulse = (-(1 + restitution) * relVy) / invSum
          a.vy -= impulse * invA
          b.vy += impulse * invB
        }
      }
    }

    // 4b. Walls at the edges of the visible area.
    const walls = state.walls
    if (walls) {
      for (const b of bodies) {
        const halfW = (b.width * b.scaleX) / 2
        const halfH = (b.height * b.scaleY) / 2
        const left = b.x - halfW - walls.left
        const right = walls.right - (b.x + halfW)
        if (!b.walled) {
          // Still flying in from off-screen: start walling once fully in view.
          if (left >= 0 && right >= 0) b.walled = true
          continue
        }
        if (b.pinned) continue
        // Sideways: squash against the edge and bounce back, like the cushion.
        for (const [over, dir] of [
          [-left, 1],
          [-right, -1],
        ] as const) {
          if (over <= 0) continue
          b.x += dir * over * 0.82
          if (b.vx * dir < 0) {
            const hit = Math.abs(b.vx)
            b.vx = dir * hit * (0.58 + params.bounciness * 0.34)
            b.squishV -= clamp(hit * squishGain * 0.95, 0, 12)
            b.impactGlow = Math.min(1, b.impactGlow + clamp(hit / 760, 0.15, 1) * 0.6)
          }
        }
        // Top and bottom: just bounce.
        for (const [over, dir] of [
          [walls.top - (b.y - halfH), 1],
          [b.y + halfH - walls.bottom, -1],
        ] as const) {
          if (over <= 0) continue
          b.y += dir * over * 0.82
          if (b.vy * dir < 0) b.vy = dir * Math.abs(b.vy) * restitution
        }
      }
    }

    // 4c. Deliver the travelling ripple nudges.
    for (let p = state.wavePulses.length - 1; p >= 0; p--) {
      const pulse = state.wavePulses[p]
      pulse.delay -= dt
      if (pulse.delay > 0) continue
      const t = bodies[pulse.target]
      if (t && !t.pinned) {
        const w = pulse.amplitude * (0.55 + params.bounciness * 0.45)
        t.vx += pulse.direction * w * 105
        t.vy = Math.max(maxUpVy, t.vy - w * (multiLine ? 22 : 42))
        t.squishV -= w * (1.8 + params.squish * 2.4)
        t.impactGlow = Math.min(1, t.impactGlow + pulse.amplitude * 0.65)
      }
      state.wavePulses.splice(p, 1)
    }

    // 5. Squash spring, then area-keeping squash and stretch, lean and tilt.
    for (const b of bodies) {
      b.squishV += (-squishK * b.squishQ - (squishC + calmSquish) * b.squishV) * dt
      b.squishQ = clamp(b.squishQ + b.squishV * dt, -0.4, 0.38)
      b.scaleX = clamp(1 + b.squishQ, 0.6, 1.38)
      b.scaleY = clamp(Math.pow(1 / b.scaleX, 0.84), 0.74, 1.48)
      b.skewX += (clamp(-b.vx * 0.0085, -16, 16) - b.skewX) * Math.min(1, dt * 22)
      b.rotation += (clamp(b.vy * 0.015 + b.vx * 0.0022, -9, 9) - b.rotation) * Math.min(1, dt * 18)
      b.impactGlow = Math.max(0, b.impactGlow - dt * 2.8)
    }
  }

  for (let i = state.impacts.length - 1; i >= 0; i--) {
    state.impacts[i].age += total
    if (state.impacts[i].age >= state.impacts[i].duration) state.impacts.splice(i, 1)
  }

  // Settled: everything home and still, then snap exactly to rest.
  let pinned = false
  let pos = 0
  let vel = 0
  let squish = 0
  for (const b of bodies) {
    if (b.pinned) pinned = true
    pos = Math.max(pos, Math.abs(b.x - b.restX), Math.abs(b.y - b.restY))
    vel = Math.max(vel, Math.abs(b.vx), Math.abs(b.vy))
    squish = Math.max(squish, Math.abs(b.squishQ), Math.abs(b.squishV) * 0.05)
  }
  if (
    !pinned &&
    state.elapsed > 0.35 &&
    pos < 0.35 &&
    vel < 2.2 &&
    squish < 0.005 &&
    !state.impacts.length &&
    !state.wavePulses.length
  ) {
    snapToRest(state)
  } else {
    state.isSettled = false
  }
}
