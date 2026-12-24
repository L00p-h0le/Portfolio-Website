import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { content } from '../content'
import { gsap, prefersReducedMotion, ScrollTrigger, scrollToTarget, useGSAP } from '../lib/gsap'
import { onHeroReady } from '../lib/heroReady'

const LINKS = [
  { id: 'projects', label: 'Projects' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: "Let's talk" },
]

export function Navbar() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)

  // Comes in once the hero name has landed, then stays. If someone scrolls on
  // before that, it comes in once the next screen is about halfway up.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion()
      const tl = gsap.timeline({ paused: true })
      tl.fromTo(
        '[data-nav-in]',
        { autoAlpha: 0, y: -12 },
        { autoAlpha: 1, y: 0, duration: reduce ? 0.01 : 0.6, ease: 'power3.out', stagger: reduce ? 0 : 0.07 },
      )
      const show = () => {
        if (!tl.isActive() && tl.progress() === 0) tl.play()
      }
      const stopWaiting = onHeroReady(show)
      ScrollTrigger.create({
        start: () => innerHeight * 0.45,
        once: true,
        onEnter: show,
      })
      return stopWaiting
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

  // Always shown on the hero. Past it, hides while scrolling down and comes
  // back on scrolling up or when the pointer nears the top edge.
  const [hidden, setHidden] = useState(false)
  useGSAP(() => {
    let down = false
    let nearTop = false
    const update = (scroll = scrollY) => setHidden(scroll > innerHeight && down && !nearTop)
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        down = self.direction === 1
        update(self.scroll())
      },
    })
    // Leaving the top edge waits for the next scroll to hide it again.
    const onMove = (e: PointerEvent) => {
      const near = e.clientY < 96
      if (near === nearTop) return
      nearTop = near
      if (near) update()
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => removeEventListener('pointermove', onMove)
  })

  const initials = content.name.split(' ').map((w) => w[0]).join('')

  const go = (target: string | number) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToTarget(target)
  }

  // Floating pieces rather than a full-width bar: the initials in a circle on
  // the left, the links in a pill on the right.
  const glass = 'border border-line bg-bg/80 backdrop-blur-md'

  return (
    <header
      ref={root}
      className={`pointer-events-none fixed inset-x-0 top-0 z-60 h-(--nav-h) transition-[opacity,translate] duration-300 ease-out ${
        hidden
          ? '-translate-y-4 opacity-0 has-[:focus-visible]:translate-y-0 has-[:focus-visible]:opacity-100 [&_*]:pointer-events-none!'
          : ''
      }`}
    >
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
        </div>
      </div>
    </header>
  )
}
