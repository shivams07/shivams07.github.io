import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import styles from './Reveal.module.css'

/**
 * Fades and lifts its children in once they scroll into view. `index` staggers siblings that
 * enter together (60ms apart). Browsers with scroll-driven animations scrub the entrance with
 * the scroll position instead (see Reveal.module.css).
 *
 * The pre-rendered HTML and the first client render both say `data-visible="false"`, so hydration
 * matches. The hidden state only applies under `html.js` (set by an inline script in index.html
 * before first paint), so the pre-rendered page shows every block when JavaScript does not run.
 */
export function Reveal({ children, className, index }: { children: ReactNode; className?: string; index?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (visible || !ref.current) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [visible])

  const style = index === undefined ? undefined : ({ '--i': index } as CSSProperties)

  return (
    <div ref={ref} data-visible={visible} className={[styles.reveal, className].filter(Boolean).join(' ')} style={style}>
      {children}
    </div>
  )
}
