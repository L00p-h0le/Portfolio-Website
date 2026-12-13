import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../lib/gsap'

/**
 * Work history. On desktop a sticky column shows the active role's year in big
 * numerals, swapping as each role scrolls into focus.
 */
export function Experience() {
  const root = useRef<HTMLElement>(null)
  const index = useRef<HTMLSpanElement>(null)
  const jobs = content.experience

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean }
        const rows = gsap.utils.toArray<HTMLElement>('[data-job]')

        // Sticky year: switch to whichever role is in focus.
        if (desktop) {
          const activate = (i: number) => {
            if (index.current) index.current.textContent = String(i + 1).padStart(2, '0')
            gsap.utils.toArray<HTMLElement>('[data-year]').forEach((el, k) => {
              gsap.to(el, {
                autoAlpha: k === i ? 1 : 0,
                yPercent: k === i ? 0 : k < i ? -30 : 30,
                duration: !motion ? 0 : k === i ? 0.8 : 0.4,
                ease: 'power3.out',
                overwrite: true,
              })
            })
          }
          gsap.set('[data-year]', {
            autoAlpha: (k: number) => (k === 0 ? 1 : 0),
            yPercent: (k: number) => (k === 0 ? 0 : 30),
          })
          // The switch line sits high (40%) so a short role, one with no
          // bullet points, keeps its year while it is the one being read.
          rows.forEach((row, i) => {
            ScrollTrigger.create({
              trigger: row,
              start: i === 0 ? 'top 90%' : 'top 40%',
              end: 'bottom 40%',
              onToggle: (self) => self.isActive && activate(i),
            })
          })
        }

        if (!motion) return

        gsap.from('[data-head]', {
          autoAlpha: 0,
          y: 30,
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: 'top 75%' },
        })

        // Progress spine beside the list.
        gsap.fromTo(
          '[data-spine]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: '[data-list]', start: 'top 60%', end: 'bottom 60%', scrub: 0.3 },
          },
        )

        rows.forEach((row) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 80%' } })
          tl.from(row.querySelector('[data-rule]'), { scaleX: 0, duration: 1, ease: 'power3.inOut' }, 0)
          tl.from(row.querySelectorAll('[data-rise]'), { autoAlpha: 0, y: 28, duration: 0.7, stagger: 0.07 }, 0.15)
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="work" ref={root} className="px-5 py-24 md:px-10 md:py-36">
      <div className="lg:grid lg:grid-cols-12 lg:gap-10">
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
            <h2
              data-head
              className="font-display text-[clamp(2.25rem,4.6vw,4.5rem)] font-bold leading-none tracking-[-0.03em]"
            >
              Where I&rsquo;ve <em className="font-serif font-normal text-accent">worked</em>
            </h2>

            <div className="mt-14 hidden lg:block">
              <div className="display-wide relative h-[1em] text-[clamp(4rem,9.4vw,11rem)] leading-none" aria-hidden="true">
                {jobs.map((job, i) => (
                  <div key={i} data-year className="absolute left-0 top-0">
                    {job.year}
                  </div>
                ))}
              </div>
              <p className="label mt-6 text-muted">
                <span ref={index} className="text-fg">
                  01
                </span>{' '}
                / {String(jobs.length).padStart(2, '0')}
              </p>
            </div>
          </div>
        </aside>

        <ol data-list className="relative mt-14 lg:col-span-7 lg:mt-0 lg:pl-10">
          <span
            data-spine
            aria-hidden="true"
            className="absolute bottom-0 left-0 top-0 hidden w-px origin-top bg-accent lg:block"
          />
          {jobs.map((job, i) => (
            <li key={i} data-job className="relative pb-14 pt-8 md:pb-20">
              <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-line" />
              <div data-rise className="label flex justify-between text-muted">
                <span>{job.period}</span>
                <span>{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div data-rise aria-hidden="true" className="display-wide mt-6 text-[clamp(3.5rem,19vw,7rem)] lg:hidden">
                {job.year}
              </div>
              <h3
                data-rise
                className="mt-6 font-display text-3xl font-bold leading-none tracking-[-0.02em] md:text-5xl"
              >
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
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
