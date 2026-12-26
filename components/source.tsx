import { codeToTokens, type Theme } from '@pierre/highlights'
import { ArrowLeftIcon } from 'lucide-react'
import { MARKDOWN } from '@/app/markdown'
import { CopyButton } from '@/components/copy-button'
import { ThemeToggle } from '@/components/theme-toggle'

/** Every token paints with `var(--hls-<type>)`; globals.css owns the colors. */
const THEME: Theme = {
  appearance: 'light',
  cssVariables: true,
  name: 'source',
  style: {},
}
const ITALIC = 1
const BOLD = 2

const CONTROL =
  'text-muted hover:text-ink flex h-11 items-center gap-1.5 text-sm transition-colors duration-150'

/** The page as Markdown, shown in its place while the address ends in #markdown. */
export function Source() {
  const { tokens } = codeToTokens(MARKDOWN, { lang: 'mdx', theme: THEME })
  return (
    <main
      id="markdown"
      className="mx-auto hidden max-w-[48.75rem] px-5 pt-4 pb-24 target:block sm:px-6"
    >
      <nav className="flex items-center gap-5">
        <a href="#" className={`${CONTROL} mr-auto`}>
          <ArrowLeftIcon aria-hidden size={16} strokeWidth={1.5} />
          Back
        </a>
        <a href="/index.md" className={CONTROL}>
          index.md
        </a>
        <CopyButton text={MARKDOWN} className={CONTROL} />
        <ThemeToggle />
      </nav>
      <pre className="source">
        {tokens.map((line, row) => [
          row > 0 && '\n',
          ...line.map(({ content, color, fontStyle = 0, offset }) =>
            color ? (
              <span
                key={offset}
                style={{
                  color,
                  fontStyle: fontStyle & ITALIC ? 'italic' : undefined,
                  fontWeight: fontStyle & BOLD ? 700 : undefined,
                }}
              >
                {content}
              </span>
            ) : (
              content
            ),
          ),
        ])}
      </pre>
    </main>
  )
}
