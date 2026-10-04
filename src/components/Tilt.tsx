import type { ReactNode } from 'react'
import { useTilt } from '../hooks/useTilt'
import styles from './Tilt.module.css'

/**
 * Tilts its single child towards the pointer in 3D (mouse and trackpad only, never under reduced
 * motion). The child is the surface that rotates; it keeps `transform-style: preserve-3d`, so
 * descendants can lift off it with `[data-tilt='active'] .part { transform: translateZ(...) }`.
 * The wrapper is a one-cell grid, so the child fills it in both directions.
 */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useTilt<HTMLDivElement>()
  return (
    <div ref={ref} className={className ? `${styles.tilt} ${className}` : styles.tilt}>
      {children}
    </div>
  )
}

/** Lime specular highlight that follows the pointer. Place it inside a positioned element of the surface. */
export function TiltGlare() {
  return <span className={styles.glare} aria-hidden="true" />
}
