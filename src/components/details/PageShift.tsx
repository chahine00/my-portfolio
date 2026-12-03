// Seamless page changes: when you move to another page, the hexagon of the Axihex mark in the
// navbar lifts off, turns and opens across the screen as the new page fades in, then dissolves.
// Soft but seen: drawn in the theme's own gradient (indigo to cyan, global.css "page-shift") with a
// gentle glow, a little lighter on the light theme, where colors stand out more on white.
// One shape carried from page to page. Only between pages (not to a #section of the same page),
// and not for visitors who turn off animations.

import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

const HEX = 'M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5Z'

function PageShift() {
  const { pathname } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const mark = document.querySelector<SVGElement>('.navbar .brand__mark')
    const from = mark?.getBoundingClientRect()
    if (!from || from.width === 0) return

    const size = from.width
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    shape.setAttribute('viewBox', '0 0 24 24')
    shape.setAttribute('aria-hidden', 'true')
    shape.classList.add('page-shift')
    shape.innerHTML =
      '<defs><linearGradient id="page-shift-ink" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" class="page-shift__from"/><stop offset="1" class="page-shift__to"/></linearGradient></defs>' +
      `<path d="${HEX}" stroke="url(#page-shift-ink)" vector-effect="non-scaling-stroke"/>`
    const theme = document.documentElement.dataset.theme ?? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
    const peak = theme === 'light' ? 0.6 : 0.75
    Object.assign(shape.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${size}px`, height: `${size}px` })
    document.body.appendChild(shape)

    // From the mark to the middle of the screen, big enough to frame it, turning a sixth of a turn.
    // Its real size grows (not a scale), so the line stays a fine 1.2px all the way.
    const fromX = from.left + size / 2
    const fromY = from.top + size / 2
    const toX = window.innerWidth / 2
    const toY = window.innerHeight / 2
    const end = Math.max(window.innerWidth, window.innerHeight) * 0.9
    const at = (k: number, grow: number, turn: number, opacity: number, offset?: number) => {
      const side = size + (end - size) * grow
      const x = fromX + (toX - fromX) * k
      const y = fromY + (toY - fromY) * k
      return { left: `${x - side / 2}px`, top: `${y - side / 2}px`, width: `${side}px`, height: `${side}px`, rotate: `${turn}deg`, opacity, ...(offset === undefined ? {} : { offset }) }
    }
    const animation = shape.animate(
      [at(0, 0, 0, 0), at(0.15, 0.06, 12, peak, 0.18), at(0.6, 0.35, 40, peak * 0.75, 0.5), at(1, 1, 60, 0)],
      { duration: 850, easing: 'cubic-bezier(0.25, 0.6, 0.25, 1)' },
    )
    const done = () => shape.remove()
    animation.onfinish = done
    animation.oncancel = done
    return () => animation.cancel()
  }, [pathname])

  return null
}

export default PageShift
