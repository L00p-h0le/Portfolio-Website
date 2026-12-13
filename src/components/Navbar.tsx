import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { content } from '../content'
import { gsap, prefersReducedMotion, ScrollTrigger, scrollToTarget, useGSAP } from '../lib/gsap'
import { ThemeToggle } from './ThemeToggle'

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: "Let's talk" },
]

export function Navbar() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)

  // Hidden on the hero; comes in as the second screen (#what) slides up over
  // it, and leaves again on the way back up.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion()
      const tl = gsap.timeline()
      tl.fromTo(
        '[data-nav-in]',
        { autoAlpha: 0, y: -12 },
        { autoAlpha: 1, y: 0, duration: reduce ? 0.01 : 0.6, ease: 'power3.out', stagger: reduce ? 0 : 0.07 },
      )
      ScrollTrigger.create({
        // Looked up on the document: this hook's scope is the header itself.
        trigger: document.getElementById('what'),
        start: 'top 45%',
        end: 'max',
        animation: tl,
        toggleActions: 'play none none reverse',
      })
    },
    { scope: root },
  )

  // Highlight the link of the section in view. Refreshed after the pinned
  // sections so their extra scroll distance is accounted for.
  useGSAP(() => {
    LINKS.forEach(({ id }) => {
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        refreshPriority: -1,
        onToggle: (self) => setActive((current) => (self.isActive ? id : current === id ? null : current)),
      })
    })
  })

  const initials = content.name.split(' ').map((w) => w[0]).join('')

  const go = (target: string | number) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToTarget(target)
  }

  // Floating pieces rather than a full-width bar: the initials in a circle on
  // the left, the links in a pill and the theme toggle on the right.
  const glass = 'border border-line bg-bg/80 backdrop-blur-md'

  return (
    <header ref={root} className="pointer-events-none fixed inset-x-0 top-0 z-60 h-(--nav-h)">
      <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-5 md:px-10">
        <a
          href="#top"
          onClick={go(0)}
          aria-label={`${content.name}, back to top`}
          data-nav-in
          className={`display-wide pointer-events-auto invisible grid size-11 shrink-0 place-items-center rounded-full text-[0.8rem] tracking-tight opacity-0 transition-colors hover:border-fg ${glass}`}
        >
          <span>
            {initials}
            <span className="text-accent">.</span>
          </span>
        </a>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <nav
            aria-label="Primary"
            data-nav-in
            className={`invisible flex h-11 items-center gap-3 rounded-full px-3.5 opacity-0 sm:gap-7 sm:px-7 ${glass}`}
          >
            {LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={go(`#${id}`)}
                aria-current={active === id ? 'true' : undefined}
                className={`label relative whitespace-nowrap py-1 transition-colors hover:text-fg ${
                  active === id ? 'text-fg' : 'text-muted'
                }`}
              >
                {label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-300 ${
                    active === id ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            ))}
          </nav>
          <span data-nav-in className="invisible opacity-0">
            <ThemeToggle />
          </span>
        </div>
      </div>
    </header>
  )
}
