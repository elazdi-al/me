import type { ReactNode } from 'react'
import {
  CV_URL,
  EMAIL,
  EXPERIENCE,
  GITHUB_URL,
  PROJECTS,
  X_URL,
} from '@/app/data'
import { Header } from '@/app/header'
import { Icon } from '@/components/icon'

const HEADING = 'text-muted text-sm leading-6'

function Leader() {
  return (
    <span
      aria-hidden
      className="border-line min-w-6 flex-1 -translate-y-1 border-b border-dotted"
    />
  )
}

function Cover({ file, className }: { file: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/work/${file}`}
      alt=""
      width={720}
      height={480}
      loading="lazy"
      className={`h-auto w-full rounded-lg outline -outline-offset-1 outline-black/10 dark:outline-white/10 ${className ?? ''}`}
    />
  )
}

function Named({
  icon,
  href,
  children,
}: {
  icon: string
  href?: string
  children: string
}) {
  return (
    <span className="whitespace-nowrap">
      <Icon file={icon} />
      {href ? (
        <a className="link" href={href}>
          {children}
        </a>
      ) : (
        <span className="text-ink">{children}</span>
      )}
    </span>
  )
}

export function Home({ hero, dragon }: { hero: ReactNode; dragon: ReactNode }) {
  return (
    <main className="overflow-x-clip in-[body:has(#markdown:target)]:hidden">
      {hero}
      <div className="enter max-w-page mx-auto space-y-14 px-5 pb-10 sm:px-6">
        <Header />

        <div className="text-muted space-y-4 leading-7 text-pretty">
          <p>
            I study how things break. I build{' '}
            <Named icon="reve.svg" href="https://reve.elazdi.com">
              rêve
            </Named>
            , an open-source decompiler, play CTFs with{' '}
            <Named icon="polygl0ts.svg">polygl0ts</Named>, and work on{' '}
            <Named icon="explique.webp" href="https://beta.explique.ai">
              Explique
            </Named>{' '}
            with EPFL’s THL2 lab.
          </p>
          <p>
            I’m looking for a{' '}
            <span className="text-ink">summer 2027 internship</span> in security
            engineering or AI security. Reach me at{' '}
            <a className="link" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            , on{' '}
            <a className="link" href={GITHUB_URL}>
              GitHub
            </a>{' '}
            or on{' '}
            <a className="link" href={X_URL}>
              X
            </a>
            .
          </p>
        </div>

        <section>
          <h2 className={HEADING}>Projects</h2>
          <ul className="mt-2">
            {PROJECTS.map((project) => (
              <li key={project.name} className="relative">
                <a href={project.link} className="group block py-3">
                  <span className="flex items-baseline gap-4 leading-6">
                    <span className="font-medium">
                      <Icon file={project.icon} />
                      {project.name}
                    </span>
                    <span className="contents max-sm:hidden">
                      <Leader />
                    </span>
                    <span className="text-muted group-hover:text-ink ml-auto shrink-0 text-sm transition-colors duration-150">
                      {project.context}
                    </span>
                  </span>
                  <span className="text-muted mt-0.5 block max-w-[34rem] text-sm leading-6 text-pretty">
                    {project.description}
                  </span>
                  <span className="peek">
                    <Cover
                      file={project.image}
                      className={project.darkImage && 'dark:hidden'}
                    />
                    {project.darkImage && (
                      <Cover
                        file={project.darkImage}
                        className="hidden dark:block"
                      />
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={HEADING}>Experience</h2>
          <ul className="mt-2">
            {EXPERIENCE.map((entry) => (
              <li
                key={entry.name}
                className="flex items-baseline gap-4 py-2 text-sm leading-6"
              >
                <span>{entry.name}</span>
                <Leader />
                <span className="text-muted shrink-0 tabular-nums">
                  {entry.detail}
                </span>
              </li>
            ))}
            <li>
              <a
                href={CV_URL}
                className="group flex items-baseline gap-4 py-2 text-sm leading-6"
              >
                <span className="font-medium">Resume</span>
                <Leader />
                <span className="text-muted group-hover:text-ink shrink-0 transition-colors duration-150">
                  For hiring managers
                </span>
              </a>
            </li>
          </ul>
        </section>

        {dragon}

        <footer className="text-muted pt-10 text-sm leading-6">
          © 2026 Ali El Azdi
        </footer>
      </div>
    </main>
  )
}
