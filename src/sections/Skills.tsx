import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/**
 * Skill set. On desktop the section pins and each row glides in from off the
 * right edge as you scroll, its line following just behind.
 * Phones get each row sliding in once; reduced motion shows them still.
 */
export function Skills() {
  const root = useRef<HTMLElement>(null)
  const skills = content.skills

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const rows = gsap.utils.toArray<HTMLElement>('[data-row]')
        const offscreen = () => innerWidth

        const tl = gsap.timeline({
          defaults: { immediateRender: true, ease: 'power3.out' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: `+=${rows.length * 70}%`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })

        rows.forEach((row, i) => {
          tl.fromTo(row.querySelector('[data-title]'), { x: offscreen }, { x: 0, duration: 1 }, i)
          tl.fromTo(row.querySelector('[data-line]'), { x: offscreen }, { x: 0, duration: 1.1 }, i + 0.12)
          tl.fromTo(row.querySelector('[data-link]'), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, i + 0.6)
        })
        tl.to({}, { duration: 0.6 })
      })

      mm.add(`${MQ.motion} and (max-width: 1023px)`, () => {
        gsap.utils.toArray<HTMLElement>('[data-row]').forEach((row) => {
          gsap.from(row.querySelectorAll('[data-title], [data-line]'), {
            x: '70vw',
            duration: 1,
            ease: 'power3.out',
            stagger: 0.1,
            scrollTrigger: { trigger: row, start: 'top 85%' },
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="skills" ref={root} className="overflow-hidden bg-fg text-bg">
      <div className="flex min-h-screen flex-col justify-center px-5 py-24 md:px-10 lg:px-[6.5vw] lg:pt-[calc(var(--nav-h)+3vh)] lg:pb-[5vh]">
        <h2 className="label text-bg/60">(Skill set)</h2>
        <ul className="mt-10 flex flex-col gap-10 lg:mt-[3vh] lg:gap-[2.6vh]">
          {skills.map((skill) => (
            <li key={skill.title} data-row className="relative">
              <h3
                data-title
                className="font-display text-[clamp(2.25rem,4.4vw,5.5rem)] font-medium leading-[1.04] tracking-[-0.035em]"
              >
                {skill.title}
              </h3>
              <p data-line className="mt-2 text-[clamp(0.95rem,1.1vw,1.15rem)] text-bg/60">
                {skill.line}
              </p>
              <span
                data-link
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[1.3vh] hidden h-px origin-right bg-bg/15 lg:block"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
