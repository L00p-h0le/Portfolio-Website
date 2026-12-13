import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/** Statement that lights up word by word as you scroll through it. */
export function About() {
  const root = useRef<HTMLElement>(null)
  const { about } = content

  // "*word*" marks an accent word.
  const words = about.statement.split(/\s+/).map((raw) => {
    const accent = /^\*.+\*[.,;:!?]?$/.test(raw)
    return { text: accent ? raw.replace(/\*/g, '') : raw, accent }
  })

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '[data-word]',
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: { trigger: '[data-statement]', start: 'top 78%', end: 'bottom 48%', scrub: 0.3 },
          },
        )
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="px-5 py-28 md:px-10 md:py-44">
      <div className="grid gap-8 md:grid-cols-12 md:gap-10">
        <p
          data-statement
          className="font-display text-[clamp(1.7rem,3.7vw,4rem)] font-medium leading-[1.1] tracking-[-0.02em] md:col-span-10"
        >
          {words.map((w, i) => (
            <span key={i}>
              <span
                data-word
                className={w.accent ? 'font-serif text-[1.12em] font-normal italic tracking-normal text-accent' : ''}
              >
                {w.text}
              </span>{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
