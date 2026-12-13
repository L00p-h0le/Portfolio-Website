import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { content } from '../content'
import { gsap, MQ, scrollToTarget, useGSAP } from '../lib/gsap'

/** Final screen: the collaboration call, email and links. */
export function Contact() {
  const root = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const { contact } = content

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-line]', {
          yPercent: 115,
          duration: 1.1,
          ease: 'power4.out',
          stagger: 0.1,
          scrollTrigger: { trigger: '[data-headline]', start: 'top 78%' },
        })

        gsap.from('[data-rule]', {
          scaleX: 0,
          duration: 1.2,
          ease: 'power3.inOut',
          scrollTrigger: { trigger: '[data-actions]', start: 'top 92%' },
        })
        gsap.from('[data-pill]', {
          autoAlpha: 0,
          y: 24,
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-actions]', start: 'top 92%' },
        })
      })
    },
    { scope: root },
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard blocked: fall back to the mail client.
      window.location.href = `mailto:${contact.email}`
    }
  }

  const toTop = (e: MouseEvent) => {
    e.preventDefault()
    scrollToTarget(0)
  }

  // Padding keeps descenders inside the reveal mask.
  const line = 'block overflow-hidden pb-[0.2em] -mb-[0.2em]'

  return (
    <section id="contact" ref={root}>
      <div className="px-5 pb-16 pt-28 md:px-10 md:pt-40 lg:pb-24">
        <div>
          <h2
            data-headline
            className="display-wide text-[clamp(2.2rem,10.4vw,5.5rem)] normal-case lg:text-[clamp(3.5rem,7vw,9rem)]"
          >
            {contact.headline.before.map((text) => (
              <span key={text} className={line}>
                <span data-line className="block">
                  {text}
                </span>
              </span>
            ))}
            <span className={line}>
              <span
                data-line
                className="block font-serif text-[1.18em] font-normal italic leading-[0.98] text-accent [font-stretch:100%]"
              >
                {contact.headline.accent}
              </span>
            </span>
            {contact.headline.after.map((text) => (
              <span key={text} className={line}>
                <span data-line className="block">
                  {text}
                </span>
              </span>
            ))}
          </h2>

          <div data-actions className="relative mt-16 pt-10 md:mt-24">
            <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-line" />
            <div className="flex flex-wrap items-center justify-between gap-6">
              <button
                type="button"
                data-pill
                onClick={copy}
                className="flex max-w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 rounded-full bg-fg px-7 py-5 text-left text-bg transition-transform hover:scale-[1.02] active:scale-[0.99] md:px-9"
              >
                <span className="break-all text-lg font-medium md:text-xl">{contact.email}</span>
                <span className="text-sm opacity-60" aria-live="polite">
                  {copied ? 'Copied' : 'Click to copy'}
                </span>
              </button>

              <div className="flex flex-wrap gap-3">
                {contact.links
                  .filter((link) => link.url)
                  .map((link) => (
                    <a
                      key={link.label}
                      data-pill
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-line px-6 py-4 text-lg font-medium transition-colors hover:border-fg"
                    >
                      {link.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="label mx-5 mt-10 flex justify-end pb-8 text-muted md:mx-10 md:mt-14">
        <a href="#top" onClick={toTop} className="hover:text-fg">
          Back to top ↑
        </a>
      </footer>
    </section>
  )
}
