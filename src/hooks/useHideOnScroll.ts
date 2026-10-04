import { useCallback, useEffect, useState } from 'react'

/** Scroll distance from the top of the page where the element is always shown. */
const TOP_ZONE = 16
/** Movement in px that counts as a deliberate scroll, so jitter and momentum tails do not flip it. */
const MIN_DELTA = 6

/**
 * Hide on scroll down, show on scroll up. Starts shown, which is also what the server renders:
 * the scroll listener is attached in an effect, so nothing here touches `window` during render.
 */
export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0
      const y = Math.max(window.scrollY, 0)
      if (y <= TOP_ZONE) {
        lastY = y
        setHidden(false)
        return
      }
      const delta = y - lastY
      if (Math.abs(delta) < MIN_DELTA) return
      lastY = y
      setHidden(delta > 0)
    }

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [])

  const reveal = useCallback(() => setHidden(false), [])

  return { hidden, reveal }
}
