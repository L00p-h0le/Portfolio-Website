export type Theme = 'light' | 'dark'

const listeners = new Set<() => void>()

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Storage can be unavailable (private mode); the theme still applies.
  }
  // Canvases repaint synchronously here, so a view transition captures them.
  listeners.forEach((fn) => fn())
}

export function subscribeTheme(fn: () => void): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** Switch theme with a circular reveal from (x, y) where the browser supports it. */
export function toggleTheme(x = window.innerWidth, y = 0) {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark'
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduce || typeof document.startViewTransition !== 'function') {
    setTheme(next)
    return
  }

  const transition = document.startViewTransition(() => setTheme(next))
  transition.ready
    .then(() => {
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: 700,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {
      // Transition was skipped; the theme has already changed.
    })
}
