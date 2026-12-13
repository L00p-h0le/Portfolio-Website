import type { MouseEvent } from 'react'
import { useTheme } from '../hooks/useTheme'
import { toggleTheme } from '../lib/theme'

export function ThemeToggle() {
  const theme = useTheme()

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    toggleTheme(r.left + r.width / 2, r.top + r.height / 2)
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-bg/80 text-fg backdrop-blur-md transition-colors hover:border-fg"
    >
      {/* Half-filled disc: rotates half a turn between themes. */}
      <svg className="theme-icon size-4" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
      </svg>
    </button>
  )
}
