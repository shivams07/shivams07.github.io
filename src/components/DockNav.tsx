import type { FocusEvent } from 'react'
import { NavLink, useLocation } from 'react-router'
import { profile } from '../content/profile'
import { useHideOnScroll } from '../hooks/useHideOnScroll'
import { supportsViewTransition } from '../lib/viewTransition'
import { UiIcon, type UiIconName } from './icons'
import styles from './DockNav.module.css'

const PAGES: Array<{ to: string; label: string; icon: UiIconName; end: boolean }> = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/skills', label: 'Skills', icon: 'skills', end: false },
  { to: '/projects', label: 'Projects', icon: 'projects', end: false },
]

export function DockNav() {
  const { cv, contact } = profile
  const { key } = useLocation()
  const { hidden, reveal } = useHideOnScroll(key)

  // Keyboard focus brings the dock back (CSS keeps it up while the focus ring is inside).
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.target.matches(':focus-visible')) reveal()
  }

  return (
    <nav
      className={styles.dock}
      aria-label="Primary"
      data-tone="dark"
      data-hidden={hidden ? 'true' : undefined}
      onFocus={onFocus}
    >
      <div className={styles.group} role="group" aria-label="Pages">
        {PAGES.map((page) => (
          <NavLink
            key={page.to}
            to={page.to}
            end={page.end}
            viewTransition={supportsViewTransition}
            title={page.label}
            className={({ isActive }) => `${styles.item} ${styles.page} ${isActive ? styles.active : ''}`}
          >
            <UiIcon name={page.icon} />
            <span className={styles.label}>{page.label}</span>
          </NavLink>
        ))}
      </div>
      <span className={styles.rule} aria-hidden="true" />
      <div className={styles.group} role="group" aria-label="Download and contact">
        <a className={styles.item} href={cv.href} download={cv.fileName} aria-label={`Download CV (${cv.meta})`} title="Download CV">
          <UiIcon name="cv" />
        </a>
        <a className={styles.item} href={contact.github.href} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
          <UiIcon name="github" />
        </a>
        <a className={styles.item} href={contact.linkedin.href} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
          <UiIcon name="linkedin" />
        </a>
        <a className={styles.item} href={`mailto:${contact.email}`} aria-label="Email" title="Email">
          <UiIcon name="mail" />
        </a>
      </div>
    </nav>
  )
}
