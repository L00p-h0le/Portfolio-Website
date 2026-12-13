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

  // Entrance.
  useGSAP(
    () => {
      const duration = prefersReducedMotion() ? 0 : 0.7
      gsap.to('[data-nav-bg]', { autoAlpha: 1, duration, delay: 0.2 })
      gsap.fromTo('[data-nav-in]', { y: 8 }, { autoAlpha: 1, y: 0, duration, stagger: 0.07, delay: 0.2 })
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

  return (
    <header ref={root} className="fixed inset-x-0 top-0 z-60 h-(--nav-h)">
      <div
        data-nav-bg
        className="invisible absolute inset-0 border-b border-line bg-bg/80 opacity-0 backdrop-blur-md"
      />
      <div className="relative flex h-full items-center justify-between px-5 md:px-10">
        <a
          href="#top"
          onClick={go(0)}
          aria-label={`${content.name}, back to top`}
          data-nav-in
          className="display-wide invisible shrink-0 text-xl opacity-0 transition-colors hover:text-accent"
        >
          {initials}
          <span className="text-accent">.</span>
        </a>

        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-8">
          {LINKS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={go(`#${id}`)}
              data-nav-in
              aria-current={active === id ? 'true' : undefined}
              className={`label invisible relative py-2 opacity-0 transition-colors hover:text-fg ${
                active === id ? 'text-fg' : 'text-muted'
              }`}
            >
              {label}
              <span
                className={`absolute inset-x-0 bottom-0 h-px origin-left bg-accent transition-transform duration-300 ${
                  active === id ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </a>
          ))}
          <span data-nav-in className="invisible opacity-0">
            <ThemeToggle />
          </span>
        </nav>
      </div>
    </header>
  )
}
