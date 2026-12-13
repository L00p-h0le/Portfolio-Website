import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/**
 * First screen: a clean page with the name in the bottom left. Pinned so the
 * next screen slides up over it.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [first, ...rest] = content.name.split(' ')

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-name]', { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: 0.1, delay: 0.3 })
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
      })
    },
    { scope: root },
  )

  const line = 'block overflow-hidden pb-[0.08em] -mb-[0.08em]'

  return (
    <section id="top" ref={root} className="relative h-svh overflow-hidden bg-bg">
      <div
        data-stage
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-5 pb-8 md:px-10 md:pb-10"
      >
        <div>
          <h1 className="display-wide text-[clamp(1.6rem,8.2vw,9rem)] leading-[0.86]">
            <span className={line}>
              <span data-name className="block">
                {first}
              </span>
            </span>
            {rest.length > 0 && (
              <span className={line}>
                <span data-name className="block">
                  {rest.join(' ')}
                </span>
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
