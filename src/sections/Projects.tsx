import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/** Projects: a pinned horizontal gallery on desktop, a stacked list on small screens. */
export function Projects() {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const projects = content.projects

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean }
        if (!motion) return
        const el = track.current
        if (!el) return

        // Desktop: vertical scroll drives the track sideways while pinned.
        let sideways: gsap.core.Tween | undefined
        if (desktop) {
          const distance = () => Math.max(0, el.scrollWidth - window.innerWidth)
          sideways = gsap.to(el, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pin.current,
              start: 'top top',
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
            },
          })
        }

        // Heading rises out of its masks.
        const head = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%' } })
        head.from('[data-title]', { yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: 0.12 }, 0)
        head.from('[data-head]', { autoAlpha: 0, y: 24, stagger: 0.08 }, 0.3)

        // Cards: thumbnail wipes open, text rises.
        gsap.utils.toArray<HTMLElement>('[data-card]').forEach((card) => {
          const tl = gsap.timeline({
            scrollTrigger: sideways
              ? { trigger: card, containerAnimation: sideways, start: 'left 88%' }
              : { trigger: card, start: 'top 82%' },
          })
          tl.from(card.querySelector('[data-thumb]'), { clipPath: 'inset(0 100% 0 0)', duration: 1.2, ease: 'power3.inOut' }, 0)
          tl.from(card.querySelector('[data-thumb] img'), { scale: 1.15, duration: 1.6, ease: 'power3.out' }, 0)
          tl.from(card.querySelectorAll('[data-rise]'), { autoAlpha: 0, y: 26, duration: 0.7, stagger: 0.06 }, 0.2)
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="projects" ref={root}>
      <div ref={pin} className="relative overflow-hidden lg:h-svh">
        <div
          ref={track}
          className="flex flex-col gap-20 px-5 py-24 md:px-10 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-[5vw] lg:pb-10 lg:pt-(--nav-h) lg:will-change-transform"
        >
          <header className="shrink-0 lg:w-[38vw]">
            <h2 className="display-wide text-[clamp(2.4rem,11vw,5rem)] lg:text-[clamp(3rem,5.6vw,7rem)]">
              {['Selected', 'work'].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <span data-title className={`block ${i === 1 ? 'text-accent' : ''}`}>
                    {line}
                  </span>
                </span>
              ))}
            </h2>
            <p data-head className="mt-8 max-w-sm text-lg leading-relaxed text-muted">
              A few things I have designed and built. Each one links to the live version or the code.
            </p>
            <p data-head className="label mt-8 hidden text-muted lg:block">
              {String(projects.length).padStart(2, '0')} projects, keep scrolling →
            </p>
          </header>

          {/* Equal card heights keep the tops aligned whatever the text length. */}
          {projects.map((project, i) => (
            <article key={i} data-card className="shrink-0 lg:h-[76svh] lg:w-[40vw] xl:w-[36vw]">
              <a
                data-thumb
                href={project.live ?? project.code}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title}, open the project`}
                className="group relative block aspect-[4/3] w-full overflow-hidden border border-line bg-line lg:aspect-auto lg:h-[46svh]"
              >
                {project.image ? (
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <span className="display-wide flex size-full items-center justify-center text-4xl text-muted">
                    {project.title}
                  </span>
                )}
              </a>
              <div className="mt-6 flex items-baseline justify-between gap-6">
                <h3
                  data-rise
                  className="font-display text-3xl font-bold leading-none tracking-[-0.02em] md:text-4xl"
                >
                  {project.title}
                </h3>
                <span data-rise className="label text-muted">
                  {String(i + 1).padStart(2, '0')}
                  {project.status && ` / ${project.status}`}
                </span>
              </div>
              <p data-rise className="mt-4 max-w-lg leading-relaxed text-muted">
                {project.description}
              </p>
              <div data-rise className="mt-5 flex flex-wrap items-center gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="label rounded-full border border-line px-3 py-1.5 text-muted">
                    {tag}
                  </span>
                ))}
                <span className="ml-auto flex gap-5">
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
                </span>
              </div>
            </article>
          ))}

          <div className="shrink-0 lg:w-[26vw]">
            <p className="font-serif text-4xl italic leading-tight text-accent md:text-5xl">More on GitHub</p>
            <a
              href={content.contact.github}
              target="_blank"
              rel="noreferrer"
              className="label mt-6 inline-flex rounded-full border border-line px-6 py-4 transition-colors hover:border-fg"
            >
              View all repositories ↗
            </a>
          </div>
        </div>

        <div className="absolute inset-x-10 bottom-6 hidden h-px bg-line lg:block" aria-hidden="true">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>
    </section>
  )
}
