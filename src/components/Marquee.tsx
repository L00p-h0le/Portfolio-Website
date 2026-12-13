import { useRef } from 'react'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../lib/gsap'

function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 text-accent md:size-6">
      <path
        fill="currentColor"
        d="M12 0C12.9 6.6 16.5 10.2 24 12 16.5 13.8 12.9 17.4 12 24 11.1 17.4 7.5 13.8 0 12 7.5 10.2 11.1 6.6 12 0Z"
      />
    </svg>
  )
}

/** Endless strip of skill tags. Speeds up and changes direction with the scroll. */
export function Marquee({ items }: { items: string[] }) {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const loop = gsap.to(track.current, { xPercent: -50, duration: 46, ease: 'none', repeat: -1 })
        // Start well into the loop so it can also run backwards.
        loop.totalTime(loop.duration() * 100)

        ScrollTrigger.create({
          trigger: document.documentElement,
          start: 0,
          end: 'max',
          onUpdate(self) {
            const dir = self.direction
            const boost = Math.min(Math.abs(self.getVelocity()) / 350, 7)
            gsap.to(loop, {
              timeScale: dir * (1 + boost),
              duration: 0.25,
              overwrite: true,
              onComplete: () => {
                gsap.to(loop, { timeScale: dir, duration: 1.4, ease: 'power2.out', overwrite: true })
              },
            })
          },
        })
      })
    },
    { scope: root },
  )

  // Two identical halves: sliding by half the track's width loops seamlessly.
  const half = [...items, ...items]

  return (
    <div ref={root} className="overflow-hidden border-y border-line py-6 md:py-8" aria-label="Skills">
      <div ref={track} className="flex w-max will-change-transform">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center">
            {half.map((item, i) => (
              <li key={i} className="flex items-center">
                <Star />
                <span className="mx-8 whitespace-nowrap font-display text-lg font-semibold uppercase tracking-[0.04em] text-muted [font-stretch:125%] md:mx-12 md:text-2xl">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
