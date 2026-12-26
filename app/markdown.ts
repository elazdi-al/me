import {
  CV_URL,
  EMAIL,
  EXPERIENCE,
  GITHUB_URL,
  PROJECTS,
  X_URL,
} from '@/app/data'

const link = (url: string) => `[${url.replace('https://', '')}](${url})`

/** The page as Markdown, for agents and for people who like it plain. */
export const MARKDOWN = `---
name: Ali El Azdi
title: MSc Cyber Security, EPFL & ETH Zurich
looking_for: Summer 2027 internship
email: ${EMAIL}
resume: https://elazdi.com${CV_URL}
---

# Ali El Azdi

> I study how things break.

I build [rêve](https://reve.elazdi.com), an open-source decompiler, play CTFs with **polygl0ts**, and work on [Explique](https://beta.explique.ai) with EPFL's THL2 lab.

I'm looking for a **summer 2027 internship** in security engineering or AI security.

## Projects

${PROJECTS.map(
  ({ name, context, description, link: url }) =>
    `### ${name}\n\n\`${context}\` ${link(url)}\n\n${description}`,
).join('\n\n')}

## Experience

${EXPERIENCE.map(({ name, detail }) => `- **${name}**, ${detail}`).join('\n')}

## Contact

- Email: [${EMAIL}](mailto:${EMAIL})
- GitHub: ${link(GITHUB_URL)}
- X: ${link(X_URL)}
- Resume: ${link(`https://elazdi.com${CV_URL}`)}
`
