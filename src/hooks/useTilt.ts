import { useEffect, useRef } from 'react'

/** Tilt only for a mouse or trackpad, and only when the visitor has not asked for less motion. */
const TILT_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

const clamp = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * Pointer tilt for a card. The returned ref goes on an untransformed wrapper; the hook writes
 * `--rx`/`--ry` (-1 to 1, the side under the pointer tips away) and `--mx`/`--my` (pointer
 * position in px from the wrapper's top left) on it, plus `data-tilt="active" | "idle"`. CSS
 * turns those into the rotation, the lifted layers and the specular highlight. Pointer moves are
 * coalesced to one write per animation frame.
 *
 * No listeners are attached on touch screens, without a fine pointer or under reduced motion;
 * the hook follows those media features if they change. Nothing here runs during render.
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof window.matchMedia !== 'function') return

    const attach = () => {
      let frame = 0
      let pointerX = 0
      let pointerY = 0

      const write = () => {
        frame = 0
        const rect = el.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const x = pointerX - rect.left
        const y = pointerY - rect.top
        el.style.setProperty('--rx', ((0.5 - clamp(y / rect.height)) * 2).toFixed(3))
        el.style.setProperty('--ry', ((clamp(x / rect.width) - 0.5) * 2).toFixed(3))
        el.style.setProperty('--mx', `${x.toFixed(1)}px`)
        el.style.setProperty('--my', `${y.toFixed(1)}px`)
      }

      const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return
        pointerX = event.clientX
        pointerY = event.clientY
        if (el.dataset.tilt !== 'active') el.dataset.tilt = 'active'
        if (!frame) frame = requestAnimationFrame(write)
      }

      const reset = () => {
        cancelAnimationFrame(frame)
        frame = 0
        el.dataset.tilt = 'idle'
        el.style.setProperty('--rx', '0')
        el.style.setProperty('--ry', '0')
      }

      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', reset)
      return () => {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', reset)
        reset()
        delete el.dataset.tilt
        for (const name of ['--rx', '--ry', '--mx', '--my']) el.style.removeProperty(name)
      }
    }

    const query = window.matchMedia(TILT_QUERY)
    let detach: (() => void) | undefined
    const sync = () => {
      detach?.()
      detach = query.matches ? attach() : undefined
    }
    sync()
    query.addEventListener('change', sync)
    return () => {
      query.removeEventListener('change', sync)
      detach?.()
    }
  }, [])

  return ref
}
