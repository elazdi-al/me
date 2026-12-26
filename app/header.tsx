import { BotIcon } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'

export function Header() {
  return (
    <header className="flex items-center justify-between gap-4 pt-2">
      <div className="flex items-center gap-3">
        <span className="group relative shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={40} height={40} />
          <span aria-hidden className="bubble">
            open to a summer 2027 internship
          </span>
        </span>
        <div>
          <h1 className="leading-6 font-medium tracking-[-0.011em]">
            Ali El Azdi
          </h1>
          <p className="text-muted text-sm leading-6 text-balance">
            MSc Cyber Security, EPFL & ETH Zurich
          </p>
        </div>
      </div>
      <div className="flex shrink-0">
        <a
          href="#markdown"
          aria-label="View as Markdown, for agents"
          title="For agents"
          className="text-muted hover:text-ink grid size-11 place-items-center transition-[color,scale] duration-150 active:scale-[0.96]"
        >
          <BotIcon aria-hidden size={18} strokeWidth={1.5} />
        </a>
        <ThemeToggle />
      </div>
    </header>
  )
}
