import { useRef } from 'react'
import { content } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/**
 * Projects. On desktop the section pins and opens as a card layout: the
 * heading on the left, the first project as a card on the right. Scrolling
 * grows that card until it fills the screen, with its screenshot edge to edge
 * and the details over it. Each later project then wipes up over the current
 * one from the bottom edge. Small screens, and visitors who prefer reduced
 * motion, get a plain stacked list.
 */
export function Projects() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const projects = content.projects
  const first = projects[0]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean }
        if (!motion) return

        // Heading rises out of its mask.
        const head = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%' } })
        head.from('[data-title]', { yPercent: 105, duration: 1.1, ease: 'power4.out' }, 0)
        head.from('[data-head]', { autoAlpha: 0, y: 24, stagger: 0.08 }, 0.3)

        const panels = gsap.utils.toArray<HTMLElement>('[data-panel]')

        if (!desktop) {
          // Stacked list: screenshot wipes open, text rises.
          panels.forEach((panel) => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top 82%' } })
            tl.from(panel.querySelector('[data-shot]'), { clipPath: 'inset(0 100% 0 0)', duration: 1.2, ease: 'power3.inOut' }, 0)
            tl.from(panel.querySelector('[data-shot] img'), { scale: 1.15, duration: 1.6 }, 0)
            tl.from(panel.querySelectorAll('[data-rise]'), { autoAlpha: 0, y: 26, duration: 0.7, stagger: 0.06 }, 0.2)
          })
          return
        }

        // The card's box inside the stage, measured from the empty slot that
        // reserves its place in the layout.
        const card = () => {
          const s = slot.current!.getBoundingClientRect()
          const st = stage.current!.getBoundingClientRect()
          return { top: s.top - st.top, left: s.left - st.left, width: s.width, height: s.height }
        }

        // The card comes in with the heading, before the pin.
        gsap.from(['[data-card-info] > *', panels[0]], {
          autoAlpha: 0,
          y: 40,
          duration: 0.9,
          stagger: 0.06,
          scrollTrigger: { trigger: stage.current, start: 'top 60%' },
        })

        const HOLD = 0.35
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: stage.current,
            start: 'top top',
            end: () => `+=${innerHeight * panels.length * 1.25}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
          },
        })

        // 1. The first card grows to fill the screen, its corners squaring off.
        const zero = panels[0]
        tl.fromTo(
          zero,
          { top: () => card().top, left: () => card().left, width: () => card().width, height: () => card().height, borderRadius: 16 },
          { top: 0, left: 0, width: () => stage.current!.clientWidth, height: () => stage.current!.clientHeight, borderRadius: 0, duration: 1, ease: 'power2.inOut' },
          HOLD * 0.5,
        )
        // Its details are laid out at full width from the start, so they do
        // not rewrap while the card grows.
        tl.set(zero.querySelector('[data-details]'), { width: () => stage.current!.clientWidth }, 0)
        tl.to('[data-intro]', { autoAlpha: 0, x: -60, duration: 0.5, ease: 'power2.in' }, HOLD * 0.5)
        tl.to('[data-card-info]', { autoAlpha: 0, y: 30, duration: 0.35, ease: 'power2.in' }, HOLD * 0.5)
        tl.fromTo(zero.querySelector('[data-shade]'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, HOLD * 0.5 + 0.4)
        tl.fromTo(
          zero.querySelectorAll('[data-rise]'),
          { autoAlpha: 0, y: 60 },
          { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' },
          HOLD * 0.5 + 0.65,
        )

        // 2. Each later project wipes up over the current one.
        const expanded = HOLD * 0.5 + 1
        panels.forEach((panel, i) => {
          if (i === 0) return
          const prev = panels[i - 1]
          const at = expanded + (i - 1) * (1 + HOLD) + HOLD
          tl.fromTo(panel, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, at)
          // Its screenshot settles from a slight zoom while it is uncovered.
          tl.fromTo(panel.querySelector('[data-shot] img'), { scale: 1.18, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 1, ease: 'power2.out' }, at)
          tl.fromTo(
            panel.querySelectorAll('[data-rise]'),
            { autoAlpha: 0, y: 60 },
            { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' },
            at + 0.5,
          )
          // The outgoing project drifts up and dims under the wipe.
          tl.to(prev.querySelector('[data-shot] img'), { scale: 1.08, yPercent: -6, duration: 1, ease: 'power2.inOut' }, at)
          tl.to(prev.querySelector('[data-veil]'), { opacity: 0.6, duration: 1, ease: 'power2.inOut' }, at)
          tl.to(prev.querySelectorAll('[data-rise]'), { autoAlpha: 0, y: -40, duration: 0.4, stagger: 0.03, ease: 'power2.in' }, at)
        })
        tl.to({}, { duration: HOLD })
      })
    },
    { scope: root },
  )

  return (
    <section id="projects" ref={root}>
      {/* Desktop with motion: a pinned screen holding the intro and the stacked panels. */}
      <div ref={stage} className="lg:motion-safe:relative lg:motion-safe:h-svh lg:motion-safe:overflow-hidden">
        <div className="px-5 pt-24 pb-16 md:px-10 lg:pt-36 lg:pb-20 lg:motion-safe:absolute lg:motion-safe:inset-0 lg:motion-safe:grid lg:motion-safe:grid-cols-[38vw_1fr] lg:motion-safe:items-center lg:motion-safe:gap-[5vw] lg:motion-safe:pt-(--nav-h) lg:motion-safe:pb-10">
          <header data-intro>
            <h2 className="display-wide text-[clamp(2.4rem,11vw,5rem)] lg:text-[clamp(3rem,10.5vw,13rem)] lg:motion-safe:text-[clamp(3rem,5vw,7rem)]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span data-title className="block">
                  Projects
                </span>
              </span>
            </h2>
            <p data-head className="mt-8 max-w-sm text-lg leading-relaxed text-muted">
              A few things I have designed and built. Each one links to the live version or the code.
            </p>
            <p data-head className="label mt-8 hidden text-muted lg:motion-safe:block">
              {String(projects.length).padStart(2, '0')} projects, keep scrolling ↓
            </p>
          </header>

          {/* The first project as a card. The slot only reserves the card's
              place: the first panel is laid over it, then grows from there. */}
          <div className="hidden w-[min(42vw,46rem)] lg:motion-safe:block">
            <div ref={slot} className="h-[46svh]" />
            <div data-card-info aria-hidden="true">
              <div className="mt-6 flex items-baseline justify-between gap-6">
                <h3 className="font-display text-4xl font-bold leading-none tracking-[-0.02em] text-accent">{first.title}</h3>
                <span className="label text-muted">
                  01{first.status && ` / ${first.status}`}
                </span>
              </div>
              <p className="mt-4 line-clamp-3 max-w-lg leading-relaxed text-muted">{first.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {first.tags.map((tag) => (
                  <span key={tag} className="label rounded-full border border-line px-3 py-1.5 text-muted">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-20 px-5 md:px-10 lg:gap-0 lg:px-0 lg:motion-safe:contents">
          {projects.map((project, i) => (
            <article
              key={i}
              data-panel
              className="relative lg:h-svh lg:overflow-hidden lg:bg-fg lg:motion-safe:absolute lg:motion-safe:inset-0"
            >
              <a
                data-shot
                href={project.live ?? project.code}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title}, open the project`}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line bg-line lg:absolute lg:rounded-none lg:inset-0 lg:aspect-auto lg:border-0 lg:bg-fg"
              >
                {project.image ? (
                  <img
                    src={project.image}
                    alt=""
                    loading={i === 0 ? 'eager' : 'lazy'}
                    className="size-full object-cover object-top transition-transform duration-700 ease-out max-lg:group-hover:scale-[1.03]"
                  />
                ) : (
                  <span className="display-wide flex size-full items-center justify-center text-4xl text-muted">
                    {project.title}
                  </span>
                )}
                {/* Desktop: shade under the text, and a veil that dims the panel as the next one wipes over. */}
                <span
                  data-shade
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden bg-linear-to-t from-fg from-10% via-fg/85 via-45% to-fg/15 lg:block"
                />
                <span data-veil aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-fg opacity-0 lg:block" />
              </a>

              <div data-details className="mt-6 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:px-10 lg:pb-16 lg:text-bg">
                <span data-rise className="label block text-muted lg:text-bg/70">
                  {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                  {project.status && ` · ${project.status}`}
                </span>
                <h3
                  data-rise
                  className="mt-3 font-display text-3xl font-bold leading-none tracking-[-0.02em] text-accent md:text-4xl lg:mt-4 lg:text-[clamp(3rem,7vw,8rem)] lg:tracking-[-0.035em]"
                >
                  {project.title}
                </h3>
                <div className="lg:mt-8 lg:flex lg:items-end lg:justify-between lg:gap-16">
                  <p data-rise className="mt-4 max-w-lg leading-relaxed text-muted lg:mt-0 lg:max-w-2xl lg:text-lg lg:text-bg/80">
                    {project.description}
                  </p>
                  <div
                    data-rise
                    className="mt-5 flex flex-wrap items-center gap-2 lg:pointer-events-auto lg:mt-0 lg:max-w-md lg:shrink-0 lg:justify-end"
                  >
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="label rounded-full border border-line px-3 py-1.5 text-muted lg:border-bg/30 lg:text-bg/80"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="ml-auto flex gap-5 lg:ml-4">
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
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="absolute inset-x-10 bottom-6 z-10 hidden h-px bg-bg/25 lg:motion-safe:block" aria-hidden="true">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-6 px-5 py-24 md:px-10">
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
