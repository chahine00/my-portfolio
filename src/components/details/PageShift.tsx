// Seamless page changes: when you move to another page, the hexagon of the Axihex mark in the
// navbar lifts off, turns and opens across the screen as the new page fades in, then dissolves.
// Soft but seen: drawn in the theme's own gradient (indigo to cyan, global.css "page-shift") with a
// gentle glow, a little lighter on the light theme, where colors stand out more on white.
// One shape carried from page to page. Only between pages (not to a #section of the same page),
// and not for visitors who turn off animations.

import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'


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

    // Drawn and moved on the graphics card only (transform and opacity), so a busy moment on the
    // page's main thread (a heavy page opening right under it) can't make it stutter. The hexagon
    // is six thin bars around its middle: the whole flies and turns (the box), and each bar
    // stretches only along its length as it opens, so the line stays a fine 2px all the way.
    const size = from.width
    const fromX = from.left + size / 2
    const fromY = from.top + size / 2
    const toX = window.innerWidth / 2
    const toY = window.innerHeight / 2
    const end = Math.max(window.innerWidth, window.innerHeight) * 0.9
    // The logo's hexagon (HEX: center 12, 12 and radius 9.5 in a 24 box), at its final size.
    const radius = (end * 9.5) / 24
    const shape = document.createElement('div')
    shape.className = 'page-shift'
    shape.setAttribute('aria-hidden', 'true')
    Object.assign(shape.style, { left: `${toX}px`, top: `${toY}px` })
    const theme = document.documentElement.dataset.theme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    const peak = theme === 'light' ? 0.6 : 0.75
    // The steps: how far along the way (k), how far open (grow), the turn, the opacity, when.
    const steps: [number, number, number, number, number][] = [
      [0, 0, 0, 0, 0],
      [0.15, 0.06, 12, peak, 0.18],
      [0.6, 0.35, 40, peak * 0.75, 0.5],
      [1, 1, 60, 0, 1],
    ]
    const timing = { duration: 850, easing: 'cubic-bezier(0.25, 0.6, 0.25, 1)' }
    const opened = (grow: number) => (size + (end - size) * grow) / end
    // The theme's gradient across the hexagon, from its top left to its bottom right (as the
    // drawing's own was): how far along it a corner is, 0 → 1.
    const corner = (n: number) => {
      const a = ((-90 + 60 * n) * Math.PI) / 180
      const x = 12 + 9.5 * Math.cos(a)
      const y = 12 + 9.5 * Math.sin(a)
      return ((x - 3.8) / 16.4 + (y - 2.5) / 19) / 2
    }
    const ink = (t: number) => `color-mix(in srgb, var(--ps-from) ${Math.round((1 - t) * 100)}%, var(--ps-to))`
    const animations: Animation[] = []
    for (let n = 0; n < 6; n++) {
      const bar = document.createElement('i')
      bar.className = 'page-shift__bar'
      // A side runs from corner n to corner n + 1: its middle, and the way it points.
      const mid = ((-60 + 60 * n) * Math.PI) / 180
      const mx = radius * Math.cos(Math.PI / 6) * Math.cos(mid)
      const my = radius * Math.cos(Math.PI / 6) * Math.sin(mid)
      const angle = 30 + 60 * n
      Object.assign(bar.style, {
        width: `${radius + 2}px`,
        marginLeft: `${-(radius + 2) / 2}px`,
        background: `linear-gradient(90deg, ${ink(corner(n))}, ${ink(corner(n + 1))})`,
      })
      shape.appendChild(bar)
      animations.push(
        bar.animate(
          steps.map(([, grow, , , offset]) => {
            const k = opened(grow)
            return { transform: `translate(${mx * k}px, ${my * k}px) rotate(${angle}deg) scaleX(${k})`, offset }
          }),
          timing,
        ),
      )
    }
    document.body.appendChild(shape)
    const animation = shape.animate(
      steps.map(([k, , turn, opacity, offset]) => ({
        transform: `translate(${(fromX - toX) * (1 - k)}px, ${(fromY - toY) * (1 - k)}px) rotate(${turn}deg)`,
        opacity,
        offset,
      })),
      timing,
    )
    const done = () => shape.remove()
    animation.onfinish = done
    animation.oncancel = done
    return () => {
      animation.cancel()
      animations.forEach((bar) => bar.cancel())
    }
  }, [pathname])

  return null
}

export default PageShift
