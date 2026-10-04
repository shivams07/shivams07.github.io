import styles from './covers.module.css'

/** Captured at 1616 x 1010 (1600 x 1000 CSS px) and resized with `sips`: `npm run covers`. */
const WIDTHS = [808, 1616] as const
const RATIO = { width: 1616, height: 1010 }

/**
 * A site capture in a browser mock: a rounded window with a top bar and three dots, inset from the
 * frame's top and sides and running off its bottom edge. The frame and its lime glow come from the
 * card's cover (ProjectCard.module.css), so the designed covers share them.
 */
export function BrowserCover({ image, priority }: { image: string; priority?: boolean }) {
  const [small] = WIDTHS
  return (
    <div className={styles.browser}>
      <div className={styles.bar} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <img
        className={styles.shot}
        src={`${image}-${small}.jpg`}
        srcSet={WIDTHS.map((width) => `${image}-${width}.jpg ${width}w`).join(', ')}
        sizes="(min-width: 768px) 50vw, 100vw"
        width={RATIO.width}
        height={RATIO.height}
        alt=""
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
    </div>
  )
}
