import { Fragment } from 'react'
import type { Project, ProjectCover } from '../content/types'
import { BrowserCover } from './covers/BrowserCover'
import { FigmaToCodeCover } from './covers/FigmaToCodeCover'
import { NomiCover } from './covers/NomiCover'
import { UiIcon } from './icons'
import { PillLink } from './PillLink'
import { Tilt, TiltGlare } from './Tilt'
import styles from './ProjectCard.module.css'

function Cover({ cover, priority }: { cover: ProjectCover; priority?: boolean }) {
  switch (cover.kind) {
    case 'browser':
      return <BrowserCover image={cover.image} priority={priority} />
    case 'nomi':
      return <NomiCover />
    case 'figma-to-code':
      return <FigmaToCodeCover />
  }
}

/**
 * Mono meta line under the title: the role, then the status when there is one. Each " · " segment
 * keeps its trailing dot and never splits, so a narrow card wraps between segments and a dot never
 * starts a line.
 */
function ProjectMeta({ project }: { project: Project }) {
  const parts = [...project.role.split(' · '), ...(project.status ? [project.status] : [])]
  return (
    <p className={styles.meta}>
      {parts.map((part, index) => {
        const last = index === parts.length - 1
        return (
          <Fragment key={part}>
            <span className={styles.metaPart}>{last ? part : `${part} ·`}</span>
            {!last && ' '}
          </Fragment>
        )
      })}
    </p>
  )
}

export function ProjectCard({
  project,
  variant,
  priority,
}: {
  project: Project
  variant: 'compact' | 'expanded'
  priority?: boolean
}) {
  const [primary] = project.links
  const titleId = `${project.id}-title`
  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <Tilt>
        <a className={styles.main} href={primary.href} target="_blank" rel="noreferrer">
          {/* The badge sits beside the clipped cover, not inside it, so it can lift off in 3D. */}
          <div className={styles.media}>
            <div className={styles.cover}>
              <div className={styles.stage}>
                <Cover cover={project.cover} priority={priority} />
              </div>
              <TiltGlare />
            </div>
            {project.badge && <span className={styles.badge}>{project.badge}</span>}
          </div>
          <div className={styles.titleRow}>
            <span className={styles.arrow}>
              <UiIcon name="circle-arrow" size={48} />
            </span>
            <div className={styles.heading}>
              <h3 id={titleId} className={styles.title}>
                {project.name}
              </h3>
              <ProjectMeta project={project} />
            </div>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </div>
        </a>
      </Tilt>
      {variant === 'expanded' && (
        <div className={styles.details}>
          <p className={styles.summary}>{project.summary}</p>
          <ul className={styles.highlights} aria-label={`${project.name} highlights`}>
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
          <ul className={styles.stack} aria-label={`${project.name} tech stack`}>
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
          <div className={styles.links}>
            {project.links.map((link) => (
              <PillLink key={link.href} href={link.href} newTab variant="outline" icon="arrow-up-right">
                {link.label}
              </PillLink>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
