/**
 * ScrollExpand, from React Bits (reactbits.dev), TypeScript + Tailwind variant.
 *
 * Local changes: no 'use client'; a `restScrim` prop; `titleClassName`, `overlayClassName` and
 * `mediaClassName` props; the scrim is a flat tint in the site's colour; the
 * overlay ignores the pointer until it has mostly faded in; `endWidth`,
 * `endHeight` and `endTop` let the frame stop short of full screen, and the
 * overlay sits outside the frame so it can go around it; the frame is
 * resized instead of clipped, so the media always fits it.
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v)

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1)
  return t * t * (3 - 2 * t)
}

type ConfigKey =
  | 'startWidth'
  | 'startHeight'
  | 'startRadius'
  | 'endWidth'
  | 'endHeight'
  | 'endTop'
  | 'endRadius'
  | 'mediaZoom'
  | 'scrollDistance'
  | 'holdDistance'
  | 'smoothing'
  | 'overlayScrim'
  | 'restScrim'
  | 'useWindowScroll'
  | 'enabled'

export interface ScrollExpandProps {
  src?: string
  mediaType?: 'image' | 'video'
  poster?: string
  alt?: string
  title?: string
  scrollHint?: string
  startWidth?: number
  startHeight?: number
  startRadius?: number
  /** Size and top edge of the fully open frame, in percent of the stage. */
  endWidth?: number
  endHeight?: number
  endTop?: number
  endRadius?: number
  mediaZoom?: number
  scrollDistance?: number
  holdDistance?: number
  smoothing?: number
  overlayScrim?: number
  /** Scrim strength while the frame is at rest, so a title stays readable on light media. */
  restScrim?: number
  useWindowScroll?: boolean
  enabled?: boolean
  children?: ReactNode
  className?: string
  /** Extra classes for the title over the resting frame. */
  titleClassName?: string
  /** Replaces the overlay's default centred layout. */
  overlayClassName?: string
  /** Extra classes for the image or video. */
  mediaClassName?: string
  style?: CSSProperties
  [key: string]: unknown
}

const ScrollExpand: React.FC<ScrollExpandProps> = ({
  src = '',
  mediaType = 'image',
  poster = '',
  alt = '',
  title = '',
  scrollHint = '',
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endWidth = 100,
  endHeight = 100,
  endTop = 0,
  endRadius = 0,
  mediaZoom = 1.35,
  scrollDistance = 1.2,
  holdDistance = 0.35,
  smoothing = 0.1,
  overlayScrim = 0.45,
  restScrim = 0,
  useWindowScroll = false,
  enabled = true,
  children,
  className = '',
  titleClassName = 'font-bold tracking-[-0.03em]',
  overlayClassName = 'flex flex-col items-center justify-center text-center p-[6%]',
  mediaClassName = '',
  style,
  ...rest
}: ScrollExpandProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const frameRef = useRef<HTMLDivElement | null>(null)
  const mediaRef = useRef<HTMLImageElement & HTMLVideoElement>(null)
  const titleRef = useRef<HTMLDivElement | null>(null)
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const scrimRef = useRef<HTMLDivElement | null>(null)
  const hintRef = useRef<HTMLDivElement | null>(null)

  const propsRef = useRef<Required<Pick<ScrollExpandProps, ConfigKey>>>(
    {} as Required<Pick<ScrollExpandProps, ConfigKey>>,
  )
  // Kept current for the scroll handlers, without re-subscribing them.
  useLayoutEffect(() => {
    propsRef.current = {
      startWidth,
      startHeight,
      startRadius,
      endWidth,
      endHeight,
      endTop,
      endRadius,
      mediaZoom,
      scrollDistance,
      holdDistance,
      smoothing,
      overlayScrim,
      restScrim,
      useWindowScroll,
      enabled,
    }
  })

  const applyProgress = useCallback((p: number) => {
    const frame = frameRef.current
    const media = mediaRef.current
    if (!frame || !media) return
    const c = propsRef.current

    const e = smoothstep(0, 1, p)

    const lerp = (a: number, b: number) => a + (b - a) * e
    const ix = Math.max(0, lerp((100 - c.startWidth) / 2, (100 - c.endWidth) / 2))
    const startY = (100 - c.startHeight) / 2
    const top = Math.max(0, lerp(startY, c.endTop))
    const bottom = Math.max(0, lerp(startY, 100 - c.endTop - c.endHeight))
    const r = lerp(c.startRadius, c.endRadius)
    // A real box (not a clip) so the media is fitted to the frame, not the screen.
    frame.style.inset = `${top}% ${ix}% ${bottom}% ${ix}%`
    frame.style.borderRadius = `${r}px`

    media.style.transform = `scale(${c.mediaZoom + (1 - c.mediaZoom) * e})`

    if (scrimRef.current) scrimRef.current.style.opacity = `${c.restScrim + (c.overlayScrim - c.restScrim) * e}`

    if (titleRef.current) {
      const out = smoothstep(0.4, 0.88, p)
      titleRef.current.style.opacity = `${1 - out}`
      titleRef.current.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, p)
      hintRef.current.style.opacity = `${1 - gone}`
      hintRef.current.style.transform = `translate3d(0, ${8 * gone}px, 0)`
    }

    if (overlayRef.current) {
      const inn = smoothstep(0.68, 1, p)
      overlayRef.current.style.opacity = `${inn}`
      overlayRef.current.style.transform = `translate3d(0, ${18 * (1 - inn)}px, 0)`
      overlayRef.current.style.pointerEvents = inn > 0.5 ? 'auto' : 'none'
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const stage = stageRef.current
    if (!root || !track || !stage) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    let current = 0
    let target = 0
    let stageH = 0
    let running = false

    const measure = () => {
      const c = propsRef.current
      stageH = c.useWindowScroll ? window.innerHeight : root.clientHeight
      if (stageH <= 0) return
      stage.style.height = `${stageH}px`
      track.style.height = `${stageH * (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance))}px`

      const w = root.clientWidth || stageH
      stage.style.setProperty('--se-title-size', `${clamp(w * 0.075, 20, 84)}px`)
    }

    const readProgress = () => {
      const c = propsRef.current
      if (!c.enabled) return 1
      const span = stageH * Math.max(0.01, c.scrollDistance)
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top
        return clamp(-top / span, 0, 1)
      }
      return clamp(root.scrollTop / span, 0, 1)
    }

    const tick = () => {
      const c = propsRef.current
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * c.smoothing))
      current += (target - current) * k
      if (Math.abs(target - current) < 0.0004) {
        current = target
        running = false
      }
      applyProgress(current)
      raf = running ? requestAnimationFrame(tick) : 0
    }

    const kick = () => {
      if (running) return
      running = true
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onScroll = () => {
      target = readProgress()
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target
        applyProgress(current)
        return
      }
      kick()
    }

    const onResize = () => {
      measure()
      target = readProgress()
      current = target
      applyProgress(current)
    }

    measure()
    target = readProgress()
    current = target
    applyProgress(current)

    const scroller = useWindowScroll ? window : root
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(root)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
    }
  }, [applyProgress, useWindowScroll])

  const mediaClasses = `absolute inset-0 w-full h-full object-cover origin-center select-none [will-change:transform] ${mediaClassName}`

  const media =
    mediaType === 'video' ? (
      <video ref={mediaRef} className={mediaClasses} src={src} poster={poster} autoPlay muted loop playsInline />
    ) : (
      <img ref={mediaRef} className={mediaClasses} src={src} alt={alt} draggable={false} />
    )

  return (
    <div
      ref={rootRef}
      className={`relative w-full h-full ${useWindowScroll ? '' : 'overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="relative w-full">
        <div ref={stageRef} className="sticky top-0 w-full overflow-hidden [--se-title-size:4rem]">
          <div
            ref={frameRef}
            className="absolute inset-[21%_29%] overflow-hidden rounded-3xl"
          >
            {media}
            <div
              ref={scrimRef}
              className="pointer-events-none absolute inset-0 bg-fg opacity-0"
            />
          </div>
          {children ? (
            <div
              ref={overlayRef}
              className={`absolute inset-0 opacity-0 pointer-events-none [will-change:opacity,transform] ${overlayClassName}`}
            >
              {children}
            </div>
          ) : null}
          {title ? (
            <div
              ref={titleRef}
              className={`absolute inset-0 m-0 flex items-center justify-center px-[6%] text-center leading-none text-white [font-size:var(--se-title-size)] [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] pointer-events-none [will-change:opacity,transform] ${titleClassName}`}
            >
              {title}
            </div>
          ) : null}
          {scrollHint ? (
            <div
              ref={hintRef}
              className="absolute inset-x-0 bottom-5 text-center text-[0.8125rem] tracking-[0.02em] text-white/55 pointer-events-none [will-change:opacity,transform]"
            >
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default ScrollExpand
