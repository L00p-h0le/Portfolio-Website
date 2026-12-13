import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP)
gsap.defaults({ ease: 'power3.out', duration: 0.8 })
ScrollTrigger.config({ ignoreMobileResize: true })

export const MQ = {
  desktop: '(min-width: 1024px)',
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const

export const prefersReducedMotion = () => matchMedia(MQ.reduce).matches

/** Smooth-scroll to a selector or pixel offset. */
export function scrollToTarget(target: string | number) {
  if (prefersReducedMotion()) {
    gsap.set(window, { scrollTo: target })
    return
  }
  gsap.to(window, {
    scrollTo: { y: target, autoKill: true },
    duration: 1.2,
    ease: 'power3.inOut',
    overwrite: true,
  })
}

export { gsap, ScrollTrigger, useGSAP }
