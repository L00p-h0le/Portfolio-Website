import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/** Two headline lines whose words rise out of a mask as you scroll, then a short description. */
export function About() {
  const root = useRef<HTMLElement>(null)
  const { about } = content

  // "*word*" marks an accent word.
  const lines = about.lines.map((line) =>
    line.split(/\s+/).map((raw) => {
      const accent = /^\*.+\*[.,;:!?]?$/.test(raw)
      return { text: accent ? raw.replace(/\*/g, '') : raw, accent }
    }),
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 55%', scrub: 0.4 },
        })
        tl.from('[data-word]', { yPercent: 110, ease: 'power3.out', stagger: 0.12, duration: 0.6 })
        tl.from('[data-desc]', { autoAlpha: 0, y: 20, ease: 'power2.out', duration: 0.5 }, '-=0.2')
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="px-5 pt-28 pb-40 md:px-10 md:pt-44 md:pb-72">
      <h2
        data-statement
        aria-label={about.lines.join(' ').replace(/\*/g, '')}
        className="font-display text-[clamp(1.5rem,8.6vw,11rem)] font-medium leading-[1.08] tracking-[-0.02em]"
      >
        {lines.map((words, l) => (
          <span key={l} aria-hidden="true" className="block whitespace-nowrap">
            {words.map((w, i) => (
              <span key={i}>
                {/* Clipped on the bottom edge only, so italic overhangs are not cut off. */}
                <span className="-mb-[0.14em] inline-block pb-[0.14em] [clip-path:inset(-0.5em_-0.3em_0_-0.3em)]">
                  <span
                    data-word
                    className={`inline-block ${w.accent ? 'font-serif text-[1.12em] font-normal italic tracking-normal text-accent' : ''}`}
                  >
                    {w.text}
                  </span>
                </span>{' '}
              </span>
            ))}
          </span>
        ))}
      </h2>
      <p data-desc className="mt-8 text-[clamp(1.35rem,2.6vw,2.75rem)] leading-snug tracking-[-0.01em] text-muted md:mt-12">
        {about.description}
      </p>
    </section>
  )
}
