import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import ScrollExpand from '../components/ScrollExpand'
import { content } from '../content'
import type { Project } from '../content'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../lib/gsap'
import { useMediaQuery } from '../lib/useMediaQuery'

/** Scroll length of each project's expansion, in screen heights. */
const SCROLL_DISTANCE = 1
/** Extra scroll each project stays open at full screen before the next. */
const HOLD_DISTANCE = 0.5
/** Where the open frame ends up, in percent of the screen: under the navbar, with room for the details below. */
const END = { left: 10, top: 10, width: 80, height: 62 }

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Projects. On desktop each project is a ScrollExpand: its screenshot rests
 * as a framed card with the name over it, then opens into a large frame as
 * you scroll, with the details fading in on the page below it. Small screens get a plain stacked list, and visitors who prefer reduced
 * motion get the projects full screen one after another.
 */
export function Projects() {
  const root = useRef<HTMLElement>(null)
  const projects = content.projects
  const desktop = useMediaQuery(MQ.desktop)
  const reduce = useMediaQuery(MQ.reduce)

  useGSAP(
    () => {
      if (reduce) return

      // Heading rises out of its mask.
      const head = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      head.from('[data-title]', { yPercent: 105, duration: 1.1, ease: 'power4.out' }, 0)
      head.from('[data-head]', { autoAlpha: 0, y: 24, stagger: 0.08 }, 0.3)

      if (desktop) return

      // Stacked list: screenshot wipes open, text rises.
      gsap.utils.toArray<HTMLElement>('[data-panel]').forEach((panel) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top 82%' } })
        tl.from(panel.querySelector('[data-shot]'), { clipPath: 'inset(0 100% 0 0)', duration: 1.2, ease: 'power3.inOut' }, 0)
        tl.from(panel.querySelector('[data-shot] img'), { scale: 1.15, duration: 1.6 }, 0)
        tl.from(panel.querySelectorAll('[data-rise]'), { autoAlpha: 0, y: 26, duration: 0.7, stagger: 0.06 }, 0.2)
      })
    },
    { scope: root, dependencies: [desktop, reduce], revertOnUpdate: true },
  )

  // ScrollExpand sizes its scroll track in an effect, after the later
  // sections have measured their triggers: measure everything again.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [desktop, reduce])

  return (
    <section id="projects" ref={root}>
      <div className="relative">
        <header className="px-5 pt-24 pb-16 md:px-10 lg:pt-36 lg:pb-20">
          <h2 className="display-wide text-[clamp(2.4rem,11vw,5rem)] lg:text-[clamp(3rem,10.5vw,13rem)]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-title className="block">
                Projects
              </span>
            </span>
          </h2>
          <p data-head className="mt-8 max-w-sm text-lg leading-relaxed text-muted lg:mt-10">
            A few things I have designed and built. Each one links to the live version or the code.
          </p>
        </header>

        {desktop ? (
          projects.map((project, i) => (
            <ScrollExpand
              // Remount when reduced motion changes, so the track is re-measured.
              key={`${i}-${reduce}`}
              id={`project-${i}`}
              useWindowScroll
              enabled={!reduce}
              src={project.image}
              alt=""
              title={project.title}
              titleClassName="display-wide [font-size:clamp(2rem,4.2vw,4.5rem)]!"
              mediaClassName="object-top"
              overlayClassName="px-[10%] pt-[calc(var(--details-top)*1vh)] text-left"
              style={{ '--details-top': END.top + END.height + 4 } as CSSProperties}
              startWidth={40}
              startHeight={46}
              startRadius={16}
              endWidth={END.width}
              endHeight={END.height}
              endTop={END.top}
              endRadius={16}
              scrollDistance={reduce ? 0 : SCROLL_DISTANCE}
              holdDistance={reduce ? 0 : HOLD_DISTANCE}
              overlayScrim={0}
              restScrim={0.4}
              mediaZoom={1}
            >
              <OverlayDetails project={project} index={i} total={projects.length} />
            </ScrollExpand>
          ))
        ) : (
          <div className="flex flex-col gap-20 px-5 md:px-10">
            {projects.map((project, i) => (
              <StackedProject key={i} project={project} index={i} total={projects.length} />
            ))}
          </div>
        )}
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

type ItemProps = { project: Project; index: number; total: number }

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

/**
 * Desktop: the details on the page under the open frame. The frame itself
 * opens the project; the details let clicks through except on their links.
 */
function OverlayDetails({ project, index, total }: ItemProps) {
  const href = project.live ?? project.code
  return (
    <>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className="absolute"
          style={{ left: `${END.left}%`, top: `${END.top}%`, width: `${END.width}%`, height: `${END.height}%` }}
        />
      )}
      <div className="pointer-events-none relative grid grid-cols-12 items-start gap-10">
        <div className="col-span-4">
          <span className="label block text-muted">
            {pad(index + 1)} / {pad(total)}
            {project.status && ` · ${project.status}`}
          </span>
          <h3 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.5rem)] font-bold leading-none tracking-[-0.03em] text-accent">
            {project.title}
          </h3>
        </div>
        <p className="col-span-5 text-[clamp(0.875rem,0.95vw,1.05rem)] leading-relaxed text-muted">
          {project.description}
        </p>
        <span className="pointer-events-auto col-span-3 flex justify-end gap-5">
          <Links project={project} />
        </span>
      </div>
    </>
  )
}

/** Phones: a card in the stacked list. */
function StackedProject({ project, index, total }: ItemProps) {
  return (
    <article data-panel className="relative">
      <a
        data-shot
        href={project.live ?? project.code}
        target="_blank"
        rel="noreferrer"
        aria-label={`${project.title}, open the project`}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line bg-line"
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

      <div className="mt-6">
        <span data-rise className="label block text-muted">
          {pad(index + 1)} / {pad(total)}
          {project.status && ` · ${project.status}`}
        </span>
        <h3
          data-rise
          className="mt-3 font-display text-3xl font-bold leading-none tracking-[-0.02em] text-accent md:text-4xl"
        >
          {project.title}
        </h3>
        <p data-rise className="mt-4 max-w-lg leading-relaxed text-muted">
          {project.description}
        </p>
        <div data-rise className="mt-5 flex gap-5">
          <Links project={project} />
        </div>
      </div>
    </article>
  )
}
