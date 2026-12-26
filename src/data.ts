import type { ImageMetadata } from 'astro'
import expliqueIcon from '@/assets/icons/explique.webp'
import knowledgeIcon from '@/assets/icons/knowledge.svg'
import museIcon from '@/assets/icons/muse.svg'
import orchestraIcon from '@/assets/icons/orchestra.svg'
import polyglotsIcon from '@/assets/icons/polygl0ts.svg'
import reveIcon from '@/assets/icons/reve.svg'
import rewardIcon from '@/assets/icons/reward.svg'
import explique from '@/assets/work/explique.webp'
import knowledgeDark from '@/assets/work/knowledge-dark.webp'
import knowledge from '@/assets/work/knowledge.webp'
import muse from '@/assets/work/muse.webp'
import orchestra from '@/assets/work/orchestra.webp'
import reve from '@/assets/work/reve.webp'
import rewardDark from '@/assets/work/reward-dark.webp'
import reward from '@/assets/work/reward.webp'

type Project = {
  name: string
  context: string
  description: string
  link: string
  icon: ImageMetadata
  /** 720x480. */
  image: ImageMetadata
  /** The same for the dark theme, when the picture has one. */
  darkImage?: ImageMetadata
}

type Entry = {
  name: string
  detail: string
}

export const EMAIL = 'ali.elazdi@epfl.ch'
/** File in public. Copy the current one over it to update. */
export const CV_URL = '/ali-el-azdi-cv.pdf'

/** Markdown paragraphs. Links and bold are the only marks the page renders. */
export const INTRO = [
  'I study how things break. I build [rêve](https://reve.elazdi.com), an open-source decompiler, play CTFs with **polygl0ts**, and work on [Explique](https://beta.explique.ai) with EPFL’s THL2 lab.',
  `I’m looking for a **summer 2027 internship** in security engineering or AI security. Reach me at [${EMAIL}](mailto:${EMAIL}), on [GitHub](https://github.com/elazdi-al) or on [X](https://x.com/elazdi_al).`,
]

/** Names in the intro that carry a mark. */
export const MARKS: Record<string, ImageMetadata> = {
  rêve: reveIcon,
  polygl0ts: polyglotsIcon,
  Explique: expliqueIcon,
}

export const PROJECTS: Project[] = [
  {
    name: 'rêve',
    context: 'Open source',
    description:
      'A desktop reverse engineering app in Rust. It reads a Linux x86-64 binary as disassembly and decompiled C, side by side.',
    link: 'https://reve.elazdi.com',
    icon: reveIcon,
    image: reve,
  },
  {
    name: 'Explique',
    context: 'EPFL, in beta',
    description:
      'Tutoring turned around. The AI plays the student and you teach it, so explaining a course is how you learn it.',
    link: 'https://beta.explique.ai',
    icon: expliqueIcon,
    image: explique,
  },
  {
    name: 'Orchestra',
    context: 'Physical simulation',
    description:
      'Thirty-four orchestral instruments simulated from the motion of their bows, reeds, lips and strings. It plays in the browser, with no recorded sound.',
    link: 'https://orchestra.elazdi.com',
    icon: orchestraIcon,
    image: orchestra,
  },
  {
    name: 'Timing-based reward hacking',
    context: 'Research, Stanford',
    description:
      'Coding agents can fake a speedup by tampering with the timer. Our verifier rewarded none of 286 tampered copies and 59 of 65 real speedups.',
    link: 'https://github.com/elazdi-al/rl-rsi',
    icon: rewardIcon,
    image: reward,
    darkImage: rewardDark,
  },
  {
    name: 'Muse Créations',
    context: 'Jewellery website',
    description:
      'The site of a Swiss house that makes bespoke jewellery, in four languages.',
    link: 'https://musecreations.ch',
    icon: museIcon,
    image: muse,
  },
  {
    name: 'knowledge',
    context: 'Notes and write-ups',
    description:
      'What I learn, written down: advanced networks, machine learning, and how rêve works.',
    link: 'https://knowledge.elazdi.com',
    icon: knowledgeIcon,
    image: knowledge,
    darkImage: knowledgeDark,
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
