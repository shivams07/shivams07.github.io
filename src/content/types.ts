export type BrandKey =
  | 'langgraph'
  | 'langchain'
  | 'modelcontextprotocol'
  | 'crewai'
  | 'python'
  | 'openjdk'
  | 'springboot'
  | 'nodedotjs'
  | 'express'
  | 'react'
  | 'nextdotjs'
  | 'vuedotjs'
  | 'typescript'
  | 'postgresql'
  | 'mongodb'
  | 'redis'
  | 'swift'
  | 'splunk'
  | 'grafana'
  | 'kibana'
  | 'git'
  | 'docker'
  | 'intellijidea'

/** An item with `brand` renders as an icon tile; otherwise it renders as a chip. */
export interface SkillItem {
  label: string
  brand?: BrandKey
}

export interface SkillGroup {
  id: string
  title: string
  description: string
  /** Neon ring and lime icons: marks the specialism. */
  featured?: boolean
  /** Grid footprint on tablet and desktop: `wide` spans two columns, `full` spans the whole row. */
  span?: 'wide' | 'full'
  /** Footprint on the two-column tablet grid (768 to 1279px) when it should differ from `span`. */
  spanTablet?: 'single' | 'wide'
  /** Consecutive compact groups merge into one stacked card below 768px. */
  compact?: boolean
  items: SkillItem[]
}

export interface ProjectLink {
  label: 'Live site' | 'Code'
  href: string
}

/**
 * Every cover sits in the same dark frame with a lime glow. `browser` shows a site capture in a
 * browser mock: `image` is the path without the width suffix (`/covers/x` serves `x-808.jpg` and
 * `x-1616.jpg`); `nomi` and `figma-to-code` are designed SVG artwork.
 */
export type ProjectCover = { kind: 'browser'; image: string } | { kind: 'nomi' } | { kind: 'figma-to-code' }

export interface Project {
  id: string
  name: string
  badge?: string
  /** Mono meta line under the title: who the project was for and what the owner did, e.g. "Client project · Full stack and AI". */
  role: string
  /** Shown after the role when set, e.g. "In beta". */
  status?: string
  /** One sentence. */
  summary: string
  /** Exactly three short points, shown on the expanded card. */
  highlights: [string, string, string]
  stack: string[]
  links: [ProjectLink, ...ProjectLink[]]
  cover: ProjectCover
}

export interface HeadlinePart {
  text: string
  highlight?: boolean
}

export interface Profile {
  name: string
  role: string
  topBarStatement: string
  hero: {
    /** One array per visual line. */
    headline: HeadlinePart[][]
    blurb: string
    featured: { label: string; href: string }
  }
  about: { lead: string; detail: string }
  works: { heading: string; caption: string }
  skillsPage: { heading: string; subtitle: string }
  projectsPage: { heading: string; subtitle: string }
  notFound: { heading: string; message: string; homeLabel: string }
  contact: {
    kicker: string
    lines: [string, string]
    email: string
    linkedin: { href: string; label: string }
    github: { href: string; label: string }
  }
  cv: { href: string; fileName: string; meta: string }
  footerTagline: string
  projects: Project[]
  skills: SkillGroup[]
}
