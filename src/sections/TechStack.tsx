import { useRef } from 'react'
import { content, type Tech } from '../content'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/**
 * "My tech stack": a grid of logos. The first three
 * are shown large. Hovering a tile turns it ink-black with the logo in paper
 * white.
 */
export function TechStack() {
  const root = useRef<HTMLElement>(null)
  const featured = content.stack.slice(0, 3)
  const rest = content.stack.slice(3)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-tile]', {
          y: 28,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.05,
          scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="stack-title" className="relative overflow-hidden px-5 py-14 md:px-10 md:py-20">
      <h2 id="stack-title" className="label relative mb-6 text-[clamp(0.8rem,1.15vw,1.125rem)]! text-muted md:mb-8">
        My tech stack
      </h2>

      <ul className="relative grid grid-cols-3">
        {featured.map((tech) => (
          <Tile key={tech.name} tech={tech} big />
        ))}
      </ul>
      <ul className="relative mt-4 grid grid-cols-4 md:mt-8 md:grid-cols-8">
        {rest.map((tech) => (
          <Tile key={tech.name} tech={tech} />
        ))}
      </ul>
    </section>
  )
}

function Tile({ tech, big = false }: { tech: Tech; big?: boolean }) {
  // Ink on paper at rest; paper on ink when hovered.
  const ink = 'text-fg transition-colors duration-300 group-hover:text-bg'
  // Wide logos get a wider box (by the square root of their aspect) so they
  // carry about the same visual weight as the square ones.
  const viewBox = tech.icon?.viewBox ?? '0 0 24 24'
  const [, , vw, vh] = viewBox.split(' ').map(Number)
  const widen = Math.sqrt(vw / vh).toFixed(3)
  return (
    <li
      data-tile
      className={`group relative grid place-items-center transition-colors duration-300 hover:bg-fg ${
        big ? 'aspect-[3/2]' : 'aspect-square'
      }`}
    >
      {tech.icon ? (
        <svg
          role="img"
          aria-label={tech.name}
          viewBox={viewBox}
          className={`fill-current ${ink}`}
          style={{ width: `calc(${widen} * ${big ? 'clamp(2.75rem,7.5vw,7.5rem)' : 'clamp(1.75rem,3.8vw,3.75rem)'})` }}
        >
          <path d={tech.icon.path} />
        </svg>
      ) : (
        <span
          className={`display-wide ${ink} ${big ? 'text-[clamp(1rem,2.6vw,2.75rem)]' : 'text-[clamp(0.6rem,1.25vw,1.2rem)]'}`}
        >
          {tech.name}
        </span>
      )}
      <span
        aria-hidden
        className="label absolute bottom-[9%] left-[10%] hidden whitespace-nowrap text-bg/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block"
      >
        {tech.name}
      </span>
    </li>
  )
}
