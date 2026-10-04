import { useCallback, useEffect, useState } from 'react'

/** Scroll distance from the top of the page where the element is always shown. */
const TOP_ZONE = 16
/** Movement in px that counts as a deliberate scroll, so jitter and momentum tails do not flip it. */
const MIN_DELTA = 6
/** Input that starts a scroll. The first of these after a navigation ends the settling period. */
const SCROLL_INPUT = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const

/**
 * Hide on scroll down, show on scroll up. Starts shown, which is also what the server renders:
 * the scroll listener is attached in an effect, so nothing here touches `window` during render.
 *
 * After a navigation (`routeKey` changes) and after Back/Forward (`popstate`) the page is
 * "settling": the router scrolls to the top or restores a saved position, and that jump is not the
 * visitor scrolling down. Until their first wheel, touch, key or pointer input the element stays
 * shown and scroll events only move the baseline.
 */
export function useHideOnScroll(routeKey: string) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    let settling = true

    const update = () => {
      frame = 0
      const y = Math.max(window.scrollY, 0)
      if (settling || y <= TOP_ZONE) {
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

    const settle = () => {
      settling = true
      lastY = Math.max(window.scrollY, 0)
      setHidden(false)
    }

    // The baseline is left alone: wheel and touch scrolling already moved `scrollY` by the time this
    // runs, and the scroll event that follows must still see that move as a delta from the
    // position the settling period ended on.
    const onScrollInput = () => {
      settling = false
    }

    // An effect run is a fresh start for this route (and for the first mount).
    setHidden(false)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('popstate', settle)
    for (const type of SCROLL_INPUT) window.addEventListener(type, onScrollInput, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('popstate', settle)
      for (const type of SCROLL_INPUT) window.removeEventListener(type, onScrollInput)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [routeKey])

  const reveal = useCallback(() => setHidden(false), [])

  return { hidden, reveal }
}
