import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/** Second screen: what I do, in big Swiss type. Pinned while the next section covers it. */
export function WhatIDo() {
  const root = useRef<HTMLElement>(null)
  const { hero } = content

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        // Intro: as the screen slides up over the hero, the lines rise out of
        // their masks and the supporting copy follows.
        const intro = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top 55%', once: true },
        })
        intro.from('[data-word]', { yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: 0.1 }, 0)
        intro.from('[data-fade]', { autoAlpha: 0, y: 20, duration: 0.8, stagger: 0.08 }, 0.35)

        // Pinned while the next section slides over it; the lines drift apart
        // and fade bottom-up, just ahead of that edge.
        const scroll = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom top',
            pin: true,
            pinSpacing: false,
            scrub: 0.4,
          },
        })
        const lines = gsap.utils.toArray<HTMLElement>('[data-line]')
        lines.forEach((el, i) => {
          const k = lines.length - 1 - i
          scroll.to(el, { x: i % 2 ? '6vw' : '-3vw', duration: 1 }, 0)
          scroll.to(el, { autoAlpha: 0, duration: 0.3 + k * 0.03 }, 0.02 + k * 0.12)
        })
        scroll.to('[data-out]', { autoAlpha: 0, duration: 0.12 }, 0)
      })
    },
    { scope: root },
  )

  return (
    <section
      id="what"
      ref={root}
      className="relative flex min-h-svh flex-col overflow-hidden px-5 pb-8 pt-[calc(var(--nav-h)+1.5rem)] md:px-10"
    >
      <h2 className="display-wide my-auto py-10 text-[clamp(2.1rem,10.2vw,13rem)] leading-[0.92]">
        {hero.lines.map((line, i) => (
          <span key={i} data-line className="block overflow-hidden pb-[0.06em] will-change-transform">
            <span data-word className={`block whitespace-nowrap ${i === hero.lines.length - 1 ? 'text-accent' : ''}`}>
              {line}
            </span>
          </span>
        ))}
      </h2>

      <div data-out className="grid gap-6 md:grid-cols-12 md:items-end">
        <p data-fade className="max-w-md text-base leading-relaxed text-muted md:col-span-5 md:text-lg">
          {hero.intro}
        </p>
        <p data-fade className="label flex items-center gap-2 md:col-span-4 md:col-start-7">
          <span className="size-2 animate-pulse bg-accent" />
          {content.availability}
        </p>
      </div>
    </section>
  )
}
