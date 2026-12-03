// Magnetic geometry: with a mouse, the small hexagons and icons near the cursor lean toward it a
// few pixels, and settle back when it moves away. Mouse only (touch has no cursor to follow), and
// not for visitors who turn off animations. Moves them with "translate", which nothing else here
// uses on these elements, so their own hover effects (transforms) still work.

import { useEffect } from 'react'

const SELECTOR = '.trait__icon, .workflow__num, .proof-strip__mark, .hero-actions .button, .navbar__cta, .workflow__cta'
const REACH = 90 // px around an element where it starts to feel the cursor
const PULL = 0.22 // share of the distance it leans
const MAX = 7 // px at most

type Item = { el: HTMLElement; x: number; y: number; tx: number; ty: number }

function Magnetic() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const items = new Map<HTMLElement, Item>()
    let listedAt = 0
    let px = -9999
    let py = -9999
    let frame = 0

    const list = () => {
      listedAt = performance.now()
      const found = new Set(document.querySelectorAll<HTMLElement>(SELECTOR))
      for (const [el, item] of items) {
        if (!found.has(el)) {
          el.style.translate = ''
          items.delete(el)
          void item
        }
      }
      for (const el of found) if (!items.has(el)) items.set(el, { el, x: 0, y: 0, tx: 0, ty: 0 })
    }

    const tick = () => {
      frame = 0
      if (performance.now() - listedAt > 1000) list()
      let moving = false
      // Read everything first, then write: no layout thrash.
      for (const item of items.values()) {
        const r = item.el.getBoundingClientRect()
        if (r.bottom < -REACH || r.top > window.innerHeight + REACH || r.width === 0) {
          item.tx = item.ty = 0
          continue
        }
        // Where it would be without the lean.
        const cx = r.left + r.width / 2 - item.x
        const cy = r.top + r.height / 2 - item.y
        const dx = px - cx
        const dy = py - cy
        const reach = Math.max(r.width, r.height) / 2 + REACH
        const d = Math.hypot(dx, dy)
        if (d < reach) {
          const k = (1 - d / reach) * PULL
          item.tx = Math.max(-MAX, Math.min(MAX, dx * k))
          item.ty = Math.max(-MAX, Math.min(MAX, dy * k))
        } else item.tx = item.ty = 0
      }
      for (const item of items.values()) {
        item.x += (item.tx - item.x) * 0.2
        item.y += (item.ty - item.y) * 0.2
        if (Math.abs(item.tx - item.x) > 0.05 || Math.abs(item.ty - item.y) > 0.05) moving = true
        else {
          item.x = item.tx
          item.y = item.ty
        }
        item.el.style.translate = item.x || item.y ? `${item.x.toFixed(2)}px ${item.y.toFixed(2)}px` : ''
      }
      if (moving) frame = requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      px = event.clientX
      py = event.clientY
      schedule()
    }
    const onLeave = () => {
      px = py = -9999
      schedule()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', schedule)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      for (const el of items.keys()) el.style.translate = ''
    }
  }, [])

  return null
}

export default Magnetic
