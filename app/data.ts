type Project = {
  name: string
  context: string
  description: string
  link: string
  /** File in public/icons. */
  icon: string
  /** File in public/work, 720x480. */
  image: string
  /** The same for the dark theme, when the picture has one. */
  darkImage?: string
}

type Entry = {
  name: string
  detail: string
}

export const EMAIL = 'ali.elazdi@epfl.ch'
export const GITHUB_URL = 'https://github.com/elazdi-al'
export const X_URL = 'https://x.com/elazdi_al'
/** File in public. Copy the current one over it to update. */
export const CV_URL = '/ali-el-azdi-cv.pdf'

export const PROJECTS: Project[] = [
  {
    name: 'rêve',
    context: 'Open source',
    description:
      'A desktop reverse engineering app in Rust. It reads a Linux x86-64 binary as disassembly and decompiled C, side by side.',
    link: 'https://reve.elazdi.com',
    icon: 'reve.svg',
    image: 'reve.webp',
  },
  {
    name: 'Explique',
    context: 'EPFL, in beta',
    description:
      'Tutoring turned around. The AI plays the student and you teach it, so explaining a course is how you learn it.',
    link: 'https://beta.explique.ai',
    icon: 'explique.webp',
    image: 'explique.webp',
  },
  {
    name: 'Orchestra',
    context: 'Physical simulation',
    description:
      'Thirty-four orchestral instruments simulated from the motion of their bows, reeds, lips and strings. It plays in the browser, with no recorded sound.',
    link: 'https://orchestra.elazdi.com',
    icon: 'orchestra.svg',
    image: 'orchestra.webp',
  },
  {
    name: 'Timing-based reward hacking',
    context: 'Research, Stanford',
    description:
      'Coding agents can fake a speedup by tampering with the timer. Our verifier rewarded none of 286 tampered copies and 59 of 65 real speedups.',
    link: 'https://github.com/elazdi-al/rl-rsi',
    icon: 'reward.svg',
    image: 'reward.webp',
    darkImage: 'reward-dark.webp',
  },
  {
    name: 'Muse Créations',
    context: 'Jewellery website',
    description:
      'The site of a Swiss house that makes bespoke jewellery, in four languages.',
    link: 'https://musecreations.ch',
    icon: 'muse.svg',
    image: 'muse.webp',
  },
  {
    name: 'knowledge',
    context: 'Notes and write-ups',
    description:
      'What I learn, written down: advanced networks, machine learning, and how rêve works.',
    link: 'https://knowledge.elazdi.com',
    icon: 'knowledge.svg',
    image: 'knowledge.webp',
    darkImage: 'knowledge-dark.webp',
  },
]

export const EXPERIENCE: Entry[] = [
  { name: 'Research project, MLC Lab at Stanford', detail: 'Nov 2026 – now' },
  { name: 'Student Assistant, EPFL', detail: 'Sep 2026 – now' },
  { name: 'polygl0ts, EPFL CTF association', detail: 'Sep 2026 – now' },
  { name: 'Explique, with the THL2 lab at EPFL', detail: 'Jul 2026 – now' },
  {
    name: 'Bachelor thesis on Text-to-SQL, DIAS Lab',
    detail: 'Feb – Sep 2026',
  },
  { name: 'Freelance developer, Fiverr', detail: 'Nov 2021 – Jun 2024' },
]
