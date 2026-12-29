import { useRef } from 'react'
import { content } from '../content'
import type { Project } from '../content'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../lib/gsap'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Projects. On desktop a sticky column shows the active project's number and
 * name in large type, swapping as each project scrolls into focus on the right.
 */
export function Projects() {
  const root = useRef<HTMLElement>(null)
  const index = useRef<HTMLSpanElement>(null)
  const projects = content.projects

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean }
        const rows = gsap.utils.toArray<HTMLElement>('[data-row]')

        // Sticky number and name: switch to whichever project is in focus.
        if (desktop) {
          const activate = (i: number) => {
            if (index.current) index.current.textContent = pad(i + 1)
            gsap.utils.toArray<HTMLElement>('[data-big]').forEach((el, k) => {
              gsap.to(el, {
                autoAlpha: k === i ? 1 : 0,
                yPercent: k === i ? 0 : k < i ? -30 : 30,
                duration: !motion ? 0 : k === i ? 0.8 : 0.4,
                ease: 'power3.out',
                overwrite: true,
              })
            })
          }
          gsap.set('[data-big]', {
            autoAlpha: (k: number) => (k === 0 ? 1 : 0),
            yPercent: (k: number) => (k === 0 ? 0 : 30),
          })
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

        // Heading rises out of its mask.
        const head = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%' } })
        head.from('[data-title]', { yPercent: 105, duration: 1.1, ease: 'power4.out' }, 0)
        head.from('[data-head]', { autoAlpha: 0, y: 24, stagger: 0.08 }, 0.3)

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
    <section id="projects" ref={root} className="px-5 pt-24 md:px-10 lg:pt-36">
      <div className="lg:grid lg:grid-cols-12 lg:gap-10">
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
            <h2 className="display-wide text-[clamp(2.4rem,11vw,5rem)] lg:text-[clamp(2.5rem,4.6vw,8rem)]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span data-title className="block">
                  Projects
                </span>
              </span>
            </h2>
            <p data-head className="mt-8 max-w-sm text-lg leading-relaxed text-muted">
              A few things I have designed and built. Each one links to the live version or the code.
            </p>

            <div className="mt-14 hidden lg:block">
              <div className="relative h-[clamp(9rem,13vw,15rem)]" aria-hidden="true">
                {projects.map((project, i) => (
                  <div key={i} data-big className="absolute left-0 top-0">
                    <div className="display-wide text-[clamp(4rem,9.4vw,11rem)] leading-none">{pad(i + 1)}</div>
                    <div className="mt-3 font-display text-[clamp(1.5rem,2.4vw,2.5rem)] font-bold leading-none tracking-[-0.03em] text-accent">
                      {project.title}
                    </div>
                  </div>
                ))}
              </div>
              <p className="label mt-6 text-muted">
                <span ref={index} className="text-fg">
                  01
                </span>{' '}
                / {pad(projects.length)}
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
          {projects.map((project, i) => (
            <ProjectRow key={i} project={project} index={i} total={projects.length} />
          ))}
        </ol>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-6 py-24">
        <p className="font-serif text-4xl italic leading-tight text-accent md:text-5xl">More on GitHub</p>
        <a
          href={content.contact.github}
          target="_blank"
          rel="noreferrer"
          className="label inline-flex rounded-full border border-line px-6 py-4 transition-colors hover:border-fg"
        >
          View all repositories ↗
        </a>
      </div>
    </section>
  )
}

function Links({ project }: { project: Project }) {
  return (
    <>
      {project.live && (
        <a href={project.live} target="_blank" rel="noreferrer" className="label hover:text-accent">
          Live ↗
        </a>
      )}
      {project.code && (
        <a href={project.code} target="_blank" rel="noreferrer" className="label hover:text-accent">
          Code ↗
        </a>
      )}
    </>
  )
}

function ProjectRow({ project, index, total }: { project: Project; index: number; total: number }) {
  return (
    <li data-row className="relative pb-14 pt-8 md:pb-20">
      <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-line" />
      <div data-rise className="label flex justify-between text-muted">
        <span>{project.status}</span>
        <span>
          {pad(index + 1)} / {pad(total)}
        </span>
      </div>
      <a
        data-rise
        href={project.live ?? project.code}
        target="_blank"
        rel="noreferrer"
        aria-label={`${project.title}, open the project`}
        className="group mt-6 block aspect-16/10 overflow-hidden rounded-2xl border border-line bg-line"
      >
        {project.image ? (
          <img
            src={project.image}
            alt=""
            loading={index === 0 ? 'eager' : 'lazy'}
            className="size-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <span className="display-wide flex size-full items-center justify-center text-4xl text-muted">
            {project.title}
          </span>
        )}
      </a>
      <h3
        data-rise
        className="mt-6 font-display text-3xl font-bold leading-none tracking-[-0.02em] text-accent md:text-4xl lg:sr-only"
      >
        {project.title}
      </h3>
      <p data-rise className="mt-4 max-w-xl text-lg leading-relaxed text-muted lg:mt-6">
        {project.description}
      </p>
      <div data-rise className="mt-5 flex gap-5">
        <Links project={project} />
      </div>
    </li>
  )
}
