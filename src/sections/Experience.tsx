import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

const clamp = (v: number) => Math.min(100, Math.max(0, v))

/**
 * Work history: one column per role, side by side on wider screens. A
 * draggable divider splits the jobs (not the heading) into light (left of it) and dark
 * (right of it): a dark copy is laid over the light one and clipped at the
 * divider, so dragging left turns more of it dark and dragging right more light.
 */
export function Experience() {
  const root = useRef<HTMLElement>(null)
  const area = useRef<HTMLDivElement>(null)
  // Divider position, in percent of the section width. Starts between the two columns.
  const [split, setSplit] = useState(50)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-head]', {
          autoAlpha: 0,
          y: 30,
          scrollTrigger: { trigger: root.current, start: 'top 75%' },
        })
        gsap.utils.toArray<HTMLElement>('[data-job]').forEach((job) => {
          gsap.from(job.querySelectorAll('[data-rise]'), {
            autoAlpha: 0,
            y: 28,
            duration: 0.7,
            stagger: 0.07,
            scrollTrigger: { trigger: job, start: 'top 80%' },
          })
        })
      })
    },
    { scope: root },
  )

  const dragTo = (e: PointerEvent) => {
    const box = area.current?.getBoundingClientRect()
    if (box) setSplit(clamp(((e.clientX - box.left) / box.width) * 100))
  }

  // Shared by the divider line and the knob.
  const drag = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      // Stops the drag selecting text, which would then start a native drag and cancel this one.
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      dragTo(e)
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) dragTo(e)
    },
  }

  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2
    const next = {
      ArrowLeft: split - step,
      ArrowRight: split + step,
      Home: 0,
      End: 100,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setSplit(clamp(next))
  }

  return (
    <section id="work" ref={root} className="pt-24 pb-20 md:pt-36 md:pb-28">
      <h2
        data-head
        className="px-5 font-display text-[clamp(2.25rem,4.6vw,4.5rem)] font-bold leading-none tracking-[-0.03em] md:px-10"
      >
        Where I&rsquo;ve <em className="font-serif font-normal text-accent">worked</em>
      </h2>

      {/* The split covers the jobs only; the heading above stays light. */}
      <div ref={area} className="relative mt-10 overflow-hidden rounded-3xl bg-fg/6 lg:mt-14">
        <Jobs />

        {/* The dark copy: hidden from assistive tech and focus, it only repaints the right side. */}
        <div
          aria-hidden="true"
          inert
          className="theme-dark absolute inset-0 bg-bg text-fg"
          style={{ clipPath: `inset(0 0 0 ${split}%)` }}
        >
          <Jobs />
        </div>

        {/* Full-height strip so the divider can be grabbed anywhere along it; vertical swipes still scroll. */}
        <div
          {...drag}
          className="absolute inset-y-0 z-10 w-10 -translate-x-1/2 cursor-ew-resize touch-pan-y"
          style={{ left: `${split}%` }}
        >
          <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-accent" />
        </div>
        {/* The knob follows the line but stops short of the rounded edges, so it is never cut off. */}
        <div
          {...drag}
          role="slider"
          tabIndex={0}
          aria-label="Light and dark split"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(split)}
          aria-valuetext={`${Math.round(split)}% light, ${Math.round(100 - split)}% dark`}
          onKeyDown={onKey}
          className="absolute top-1/2 z-20 grid size-9 -translate-1/2 cursor-ew-resize touch-pan-y place-items-center rounded-full bg-accent text-xs text-white shadow-lg select-none"
          style={{ left: `clamp(1.5rem, ${split}%, calc(100% - 1.5rem))` }}
        >
          <span aria-hidden="true">‹ ›</span>
        </div>
      </div>
    </section>
  )
}

function Jobs() {
  const jobs = content.experience
  return (
    <div className="px-5 py-10 md:px-10 md:py-14 lg:py-16">
      <div className="grid gap-14 md:grid-cols-2 md:gap-10">
        {jobs.map((job, i) => (
          <article key={i} data-job>
            <div data-rise className="label flex justify-between text-muted">
              <span>{job.period}</span>
              <span>{String(i + 1).padStart(2, '0')}</span>
            </div>
            <div data-rise aria-hidden="true" className="display-wide mt-6 text-[clamp(3.5rem,8vw,8rem)] leading-none">
              {job.year}
            </div>
            <h3 data-rise className="mt-8 font-display text-3xl font-bold leading-none tracking-[-0.02em] md:text-4xl">
              {job.company}
            </h3>
            <p data-rise className="mt-3 font-serif text-2xl italic text-accent md:text-3xl">
              {job.role}
            </p>
            {job.summary && (
              <p data-rise className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                {job.summary}
              </p>
            )}
            {job.points && job.points.length > 0 && (
              <ul className="mt-6 max-w-xl space-y-3">
                {job.points.map((point, k) => (
                  <li key={k} data-rise className="flex gap-4 leading-snug">
                    <span aria-hidden="true" className="mt-[0.5em] size-1.5 shrink-0 bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
