import { CV_URL, EMAIL, EXPERIENCE, INTRO, PROJECTS } from '@/data'

const RESUME = `https://elazdi.com${CV_URL}`

/** The page as Markdown, for agents and for people who like it plain. */
export const MARKDOWN = `---
name: Ali El Azdi
title: MSc Cyber Security, EPFL & ETH Zurich
looking_for: Summer 2027 internship
email: ${EMAIL}
resume: ${RESUME}
---

# Ali El Azdi

${INTRO.join('\n\n')}

## Projects

${PROJECTS.map(
  ({ name, context, description, link }) =>
    `### ${name}\n\n\`${context}\` [${link.replace('https://', '')}](${link})\n\n${description}`,
).join('\n\n')}

## Experience

${EXPERIENCE.map(({ name, detail }) => `- **${name}**, ${detail}`).join('\n')}
- [Resume](${RESUME}), for hiring managers
`
