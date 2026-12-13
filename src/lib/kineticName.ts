/**
 * Puts the kinetic-text engine (kineticText.ts) on the hero name, drawn the
 * way the kinetic-hero prototype's stage draws it.
 *
 * Every character is measured where the browser laid it out (kerning kept),
 * then drawn as its own span over the real text, which turns transparent but
 * stays in the DOM. Collisions flash the accent colour and send out ripple
 * rings; optional elastic strings join neighbours. Once the name settles,
 * letters can be hovered, tapped, or dragged and flung.
 *
 * The prototype's constants are in pixels and tuned for letters about 44 px
 * wide. With `refScale` the simulation runs in those units (1 unit = `unit`
 * px, so an average letter is 44 units wide), which keeps every push, squash
 * and hop the same relative to the letter as in the prototype.
 *
 * Settings are read live from kineticTuning.ts. At rest every transform is
 * cleared, so the settled name is pixel-identical to the plain text.
 */
import { gsap } from './gsap'
import {
  createSimulationState,
  nudgeGlyph,
  releaseGlyphDrag,
  RING_SLOTS,
  setGlyphDrag,
  snapToRest,
  stepSimulation,
  type GlyphMetric,
  type SimulationState,
} from './kineticText'
import { getTuning, subscribeTuning } from './kineticTuning'

const SVG = 'http://www.w3.org/2000/svg'
/** Average letter width the prototype's constants were tuned for, px. */
const REF_GLYPH_WIDTH = 44

type Rgb = [number, number, number]

function parseColor(value: string, fallback: Rgb): Rgb {
  const v = value.trim()
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1]
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb
  }
  const rgb = v.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : fallback
}

/**
 * Animate the `lines` (elements whose only child is their text) inside `h1`,
 * with rings and strings drawn on `stage`. `onSettle` runs once, when the
 * entrance first comes to rest. Returns a cleanup that restores the plain text.
 */
export function kineticName(
  stage: HTMLElement,
  h1: HTMLElement,
  lines: HTMLElement[],
  onSettle?: () => void,
): () => void {
  const fg = parseColor(getComputedStyle(h1).color, [19, 19, 24])
  const accent = parseColor(getComputedStyle(document.documentElement).getPropertyValue('--accent'), [232, 64, 28])
  const fgCss = `rgb(${fg.join(',')})`
  const accentCss = `rgb(${accent.join(',')})`
  const finePointer = matchMedia('(pointer: fine)').matches
  const prevPosition = h1.style.position
  if (getComputedStyle(h1).position === 'static') h1.style.position = 'relative'
  lines.forEach((l) => (l.style.color = 'transparent'))

  let sim: SimulationState
  let glyphs: HTMLSpanElement[] = []
  let layer: HTMLSpanElement | null = null
  let svg: SVGSVGElement | null = null
  let rings: SVGCircleElement[][] = []
  let strings: SVGPathElement[] = []
  let width = 0
  /** Pixels per simulation unit. */
  let unit = 1
  /** Mirrored: in from the right. Launch-space x = width - screen x. */
  let rtl = false
  let running = false
  let dead = false
  let drag: { i: number; id: number; x0: number; y0: number; x: number; y: number; t: number; moved: boolean } | null = null
  let lastHover = 0
  let lastHoverX = 0

  /** Mirror a stage x in px (the same map both ways). */
  const flipX = (x: number) => (rtl ? width - x : x)
  const sign = () => (rtl ? -1 : 1)
  /** Stage px <-> simulation units. */
  const toSimX = (px: number) => flipX(px) / unit
  const toScreenX = (sim: number) => flipX(sim * unit)

  /** Pointer position in stage coordinates, kept on screen. */
  const toStage = (e: PointerEvent) => {
    const box = stage.getBoundingClientRect()
    const cx = Math.max(20, Math.min(innerWidth - 20, e.clientX))
    const cy = Math.max(24, Math.min(innerHeight - 24, e.clientY))
    return { x: cx - box.left, y: cy - box.top }
  }

  const build = (entrance: boolean) => {
    const tuning = getTuning()
    rtl = tuning.direction === 'rtl'
    const stageBox = stage.getBoundingClientRect()
    const h1Box = h1.getBoundingClientRect()
    width = stageBox.width
    const range = document.createRange()
    let widthSum = 0
    let count = 0
    const metrics: GlyphMetric[] = []
    /** Body indices per line, in reading order. */
    const reading: number[][] = []
    glyphs = []

    const letters = document.createElement('span')
    letters.setAttribute('aria-hidden', 'true')
    letters.style.cssText = 'position:absolute;inset:0;pointer-events:none;white-space:pre'
    layer = letters

    lines.forEach((line, lineIndex) => {
      const text = line.firstChild
      if (!(text instanceof Text)) return
      const lineBox = line.getBoundingClientRect()
      const centreY = lineBox.top - stageBox.top + lineBox.height / 2
      const spans: { el: HTMLSpanElement; m: GlyphMetric }[] = []
      for (let c = 0; c < text.data.length; c++) {
        range.setStart(text, c)
        range.setEnd(text, c + 1)
        const r = range.getBoundingClientRect()
        const el = document.createElement('span')
        el.textContent = text.data[c]
        el.style.cssText =
          `position:absolute;left:${r.left - h1Box.left}px;top:${lineBox.top - h1Box.top}px;` +
          `transform-origin:50% 68%;pointer-events:auto;user-select:none;touch-action:pan-y${finePointer ? ';cursor:grab' : ''}`
        letters.appendChild(el)
        widthSum += r.width
        count++
        spans.push({
          el,
          m: { lineIndex, restX: r.left - stageBox.left + r.width / 2, restY: centreY, width: r.width, height: lineBox.height },
        })
      }
      // The engine wants each line in launch order: ascending launch-space x.
      const first = glyphs.length
      reading.push(spans.map((_, c) => first + (rtl ? spans.length - 1 - c : c)))
      if (rtl) spans.reverse()
      spans.forEach(({ el, m }) => {
        const i = glyphs.length
        glyphs.push(el)
        metrics.push(m)
        el.addEventListener('pointerdown', (e) => onDown(i, e))
        el.addEventListener('pointerenter', (e) => onEnter(i, e))
      })
    })
    h1.appendChild(letters)

    // Rings and strings sit behind the letters.
    const back = document.createElementNS(SVG, 'svg')
    svg = back
    back.setAttribute('aria-hidden', 'true')
    back.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none'
    const add = <K extends 'circle' | 'path'>(tag: K, attrs: Record<string, string>) => {
      const el = document.createElementNS(SVG, tag)
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
      back.appendChild(el)
      return el
    }
    strings = []
    for (let l = 0; l < Math.max(0, metrics.length - 1); l++) {
      strings.push(add('path', { fill: 'none', 'stroke-linecap': 'round', opacity: '0' }))
    }
    rings = []
    for (let r = 0; r < RING_SLOTS; r++) {
      rings.push([
        add('circle', { fill: accentCss, stroke: 'none', opacity: '0' }),
        add('circle', { fill: 'none', stroke: accentCss, opacity: '0' }),
        add('circle', { fill: 'none', stroke: fgCss, opacity: '0' }),
      ])
    }
    stage.prepend(back)

    // Into simulation units (and mirrored when coming in from the right).
    unit = tuning.refScale && count ? widthSum / count / REF_GLYPH_WIDTH : 1
    for (const m of metrics) {
      m.restX = toSimX(m.restX)
      m.restY /= unit
      m.width /= unit
      m.height /= unit
    }

    // Join each line's last letter to the next line's first, so the whole
    // name moves as one chain.
    const bridges: [number, number][] = []
    if (tuning.linkLines) {
      for (let l = 0; l + 1 < reading.length; l++) {
        const a = reading[l].at(-1)
        const b = reading[l + 1][0]
        if (a !== undefined && b !== undefined) bridges.push(rtl ? [b, a] : [a, b])
      }
    }
    sim = createSimulationState(metrics, width / unit, tuning, bridges)
    // Keep letters on screen: walls a little inside the viewport's edges, in
    // simulation units (left and right swap when mirrored).
    const margin = 6
    const xs = [toSimX(margin - stageBox.left), toSimX(innerWidth - margin - stageBox.left)]
    sim.walls = {
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: (margin - stageBox.top) / unit,
      bottom: (innerHeight - margin - stageBox.top) / unit,
    }
    if (!entrance) snapToRest(sim)
    render()
  }

  const teardown = () => {
    layer?.remove()
    svg?.remove()
    layer = null
    svg = null
    glyphs = []
    rings = []
    strings = []
  }

  const render = () => {
    const tuning = getTuning()
    const settled = sim.isSettled

    sim.bodies.forEach((b, i) => {
      const el = glyphs[i]
      if (settled) {
        // Plain text again: no transform and no GPU layer, so it rasterises
        // exactly like the real text underneath.
        el.style.transform = ''
        el.style.willChange = ''
        el.style.color = ''
        return
      }
      el.style.willChange = 'transform'
      // Mirrored, x offsets, lean and tilt all flip.
      const s = sign()
      el.style.transform =
        `translate3d(${(s * (b.x - b.restX) * unit).toFixed(2)}px,${((b.y - b.restY) * unit).toFixed(2)}px,0) ` +
        `scale(${b.scaleX.toFixed(4)},${b.scaleY.toFixed(4)}) ` +
        `skewX(${(s * b.skewX).toFixed(2)}deg) rotate(${(s * b.rotation).toFixed(2)}deg)`
      const k = Math.min(1, b.impactGlow * tuning.flash)
      if (b.impactGlow > 0.04 && k > 0.01) {
        el.style.color = `rgb(${fg.map((c, j) => Math.round(c + (accent[j] - c) * k)).join(',')})`
      } else if (el.style.color) {
        el.style.color = ''
      }
    })

    // Elastic strings between neighbours.
    sim.links.forEach((link, l) => {
      const path = strings[l]
      if (!path) return
      const a = sim.bodies[link.left]
      const b = sim.bodies[link.right]
      const activity = Math.abs(link.strain) + Math.abs(a.vx - b.vx) * 0.0005 + Math.abs(a.y - b.y) * 0.015
      if (!tuning.strings || settled || activity < 0.01) {
        path.setAttribute('opacity', '0')
        return
      }
      const x1 = toScreenX(a.x + a.width * 0.32 * a.scaleX)
      const y1 = (a.y + a.height * 0.05) * unit
      const x2 = toScreenX(b.x - b.width * 0.32 * b.scaleX)
      const y2 = (b.y + b.height * 0.05) * unit
      const cx = (x1 + x2) / 2
      const cy = (y1 + y2) / 2 + link.sagY * unit
      path.setAttribute('d', `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`)
      path.setAttribute('stroke-width', Math.max(1.2, Math.min(4.2, 2.4 - link.strain * 1.1)).toFixed(2))
      path.setAttribute('opacity', Math.min(0.85, activity * 1.45).toFixed(3))
      path.setAttribute('stroke', link.strain > 0.12 ? accentCss : fgCss)
    })

    // Ripple rings.
    rings.forEach(([core, outer, echo], r) => {
      const ev = sim.impacts[r]
      if (!ev || tuning.ringOpacity <= 0) {
        core.setAttribute('opacity', '0')
        outer.setAttribute('opacity', '0')
        echo.setAttribute('opacity', '0')
        return
      }
      const o = tuning.ringOpacity * ev.intensity
      const cx = toScreenX(ev.x).toFixed(1)
      const cy = (ev.y * unit).toFixed(1)
      const radius = ev.maxRadius * unit
      const p = Math.min(1, ev.age / ev.duration)
      const ease = 1 - Math.pow(1 - p, 3)
      // A soft bloom right at the contact.
      const coreP = Math.min(1, p * 1.9)
      core.setAttribute('cx', cx)
      core.setAttribute('cy', cy)
      core.setAttribute('r', (5 + (1 - Math.pow(1 - coreP, 2)) * radius * 0.56).toFixed(1))
      core.setAttribute('opacity', (Math.pow(1 - coreP, 1.8) * 0.16 * o).toFixed(3))
      // The leading accent ring.
      outer.setAttribute('cx', cx)
      outer.setAttribute('cy', cy)
      outer.setAttribute('r', (6 + ease * radius).toFixed(1))
      outer.setAttribute('stroke-width', Math.max(0.6, 2.6 - p * 1.9).toFixed(2))
      outer.setAttribute('opacity', (Math.pow(1 - p, 1.35) * 0.72 * o).toFixed(3))
      // A later, smaller echo ring.
      const e = (p - 0.15) / 0.85
      if (e <= 0 || e >= 1) {
        echo.setAttribute('opacity', '0')
      } else {
        echo.setAttribute('cx', cx)
        echo.setAttribute('cy', cy)
        echo.setAttribute('r', (4 + (1 - Math.pow(1 - e, 3)) * radius * 0.76).toFixed(1))
        echo.setAttribute('stroke-width', Math.max(0.5, 1.8 - e * 1.25).toFixed(2))
        echo.setAttribute('opacity', (Math.pow(1 - e, 1.45) * 0.42 * o).toFixed(3))
      }
    })
  }

  function tick(_time: number, deltaMs: number) {
    const tuning = getTuning()
    if (tuning.paused) return sleep()
    stepSimulation(sim, (deltaMs / 1000) * tuning.timeScale, tuning)
    render()
    if (sim.isSettled && !drag) {
      sleep()
      onSettle?.()
      onSettle = undefined
    }
  }
  const wake = () => {
    if (running || dead || getTuning().paused) return
    running = true
    gsap.ticker.add(tick)
  }
  const sleep = () => {
    running = false
    gsap.ticker.remove(tick)
  }

  // Hovering across the settled name makes the letters wobble.
  function onEnter(i: number, e: PointerEvent) {
    if (!getTuning().interactive || drag || !sim.isSettled || e.pointerType === 'touch') return
    const now = performance.now()
    if (now - lastHover < 45) return
    const dir = e.clientX >= lastHoverX ? 1 : -1
    lastHover = now
    lastHoverX = e.clientX
    nudgeGlyph(sim, getTuning(), i, sign() * dir * 320, -65, -1.9)
    wake()
  }

  // Mouse and pen drag and fling a letter; touch only taps, so the page still scrolls.
  function onDown(i: number, e: PointerEvent) {
    if (!getTuning().interactive || drag || e.button > 0) return
    const target = e.currentTarget as HTMLElement
    drag = { i, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), moved: false }
    if (e.pointerType === 'touch') return
    e.preventDefault()
    target.setPointerCapture(e.pointerId)
    const p = toStage(e)
    setGlyphDrag(sim, i, toSimX(p.x), p.y / unit)
    wake()
  }

  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 4) drag.moved = true
    if (e.pointerType === 'touch') return
    drag.x = e.clientX
    drag.y = e.clientY
    drag.t = performance.now()
    const p = toStage(e)
    setGlyphDrag(sim, drag.i, toSimX(p.x), p.y / unit)
  }

  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const { i, moved } = drag
    const tuning = getTuning()
    if (e.pointerType === 'touch') {
      // A tap kicks the letter, as a click does in the prototype.
      if (!moved && e.type === 'pointerup') nudgeGlyph(sim, tuning, i, 960, -170, -4.6)
    } else if (!moved) {
      releaseGlyphDrag(sim, i)
      nudgeGlyph(sim, tuning, i, 960, -170, -4.6)
    } else {
      const dt = Math.max(0.012, (performance.now() - drag.t) / 1000)
      const vx = (sign() * (e.clientX - drag.x)) / dt / unit
      const vy = (e.clientY - drag.y) / dt / unit
      releaseGlyphDrag(sim, i, vx * 0.45, vy * 0.45)
    }
    drag = null
    wake()
  }

  // A new width means a new layout: rebuild at rest, without replaying.
  let resizeTimer = 0
  const onResize = () => {
    clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      if (dead || Math.abs(stage.getBoundingClientRect().width - width) < 1) return
      sleep()
      drag = null
      teardown()
      build(false)
    }, 150)
  }

  // Settings changed: replay rebuilds (the direction may have changed);
  // anything else just redraws and wakes the loop.
  const unsubscribe = subscribeTuning((replay) => {
    if (dead) return
    if (replay) {
      sleep()
      drag = null
      teardown()
      build(true)
    } else {
      render()
    }
    if (!sim.isSettled) wake()
  })

  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  window.addEventListener('resize', onResize)
  build(true)
  wake()

  return () => {
    dead = true
    sleep()
    unsubscribe()
    clearTimeout(resizeTimer)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    window.removeEventListener('resize', onResize)
    teardown()
    lines.forEach((l) => (l.style.color = ''))
    h1.style.position = prevPosition
  }
}
