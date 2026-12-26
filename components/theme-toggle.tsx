'use client'

import { MoonIcon, SunIcon } from 'lucide-react'
import { toggleTheme } from '@/lib/theme'

const ICON =
  'absolute size-4 transition-[opacity,scale,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
const SHOWN = 'opacity-100 scale-100 blur-none'
const HIDDEN = 'opacity-0 scale-25 blur-xs'

export function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Switch between light and dark"
      onClick={() => {
        if (document.startViewTransition)
          document.startViewTransition(toggleTheme)
        else toggleTheme()
      }}
      className="text-muted hover:text-ink relative -mr-3 grid size-11 cursor-pointer place-items-center transition-[color,scale] duration-150 active:scale-[0.96]"
    >
      <SunIcon
        aria-hidden
        strokeWidth={1.5}
        className={`${ICON} ${HIDDEN} dark:scale-100 dark:opacity-100 dark:blur-none`}
      />
      <MoonIcon
        aria-hidden
        strokeWidth={1.5}
        className={`${ICON} ${SHOWN} dark:scale-25 dark:opacity-0 dark:blur-xs`}
      />
    </button>
  )
}
