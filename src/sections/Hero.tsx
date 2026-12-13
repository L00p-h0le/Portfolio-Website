import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'
import { markHeroReady, onHeroReady } from '../lib/heroReady'
import { kineticName } from '../lib/kineticName'

/**
 * First screen: a clean page with the name in the bottom left, the role above
 * it. Pinned so the next screen slides up over it. When the name has fully come
 * to rest it marks the hero ready, which brings in the role and the navbar.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [first, ...rest] = content.name.split(' ')

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        // The letters fly in from the right, rebound off the left and collide
        // into each other, then stay playful: hover, tap or drag them. Needs
        // the real font for letter widths, so the name stays hidden until it
        // has loaded.
        const stage = root.current?.querySelector<HTMLElement>('[data-stage]')
        const h1 = root.current?.querySelector('h1')
        const lines = gsap.utils.toArray<HTMLElement>('[data-name]')
        gsap.set(lines, { autoAlpha: 0 })
        // The role waits for the name to come to rest.
        gsap.set('[data-role]', { autoAlpha: 0, y: 10 })
        const stopWaiting = onHeroReady(() => gsap.to('[data-role]', { autoAlpha: 1, y: 0, duration: 0.7 }))
        let stop = () => {}
        let alive = true
        void document.fonts.ready.then(() => {
          if (!alive || !stage || !h1) return
          gsap.set(lines, { autoAlpha: 1 })
          stop = kineticName(stage, h1, lines, markHeroReady)
        })
        gsap.from('[data-fade]', { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.08, delay: 0.7 })

        // Pinned while the next screen covers it; the type sinks back a little.
        gsap.to('[data-stage]', {
          autoAlpha: 0.3,
          y: '-6vh',
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom top',
            pin: true,
            pinSpacing: false,
            scrub: true,
          },
        })

        return () => {
          alive = false
          stopWaiting()
          stop()
        }
      })
      // Reduced motion: the name is simply there, so the hero is ready now.
      mm.add(MQ.reduce, () => markHeroReady())
    },
    { scope: root },
  )

  return (
    <section id="top" ref={root} className="relative h-svh overflow-hidden bg-bg">
      <div
        data-stage
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-5 pb-8 md:px-10 md:pb-10"
      >
        <div>
          <p
            data-role
            className="label mb-4 flex items-center gap-[0.6em] text-[clamp(0.8rem,1.15vw,1.125rem)]! text-muted md:mb-6"
          >
            <span className="size-[0.6em] bg-accent" />
            {content.role}
          </p>
          <h1 aria-label={content.name} className="display-wide text-[clamp(1.6rem,8.2vw,9rem)] leading-[0.86]">
            <span data-name className="relative block">
              {first}
            </span>
            {rest.length > 0 && (
              <span data-name className="relative block">
                {rest.join(' ')}
              </span>
            )}
          </h1>
        </div>
        <p data-fade className="label hidden shrink-0 text-muted sm:block">
          Scroll ↓
        </p>
      </div>
    </section>
  )
}
