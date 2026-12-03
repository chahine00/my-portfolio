// Seamless page changes: when you move to another page, the hexagon of the Axihex mark in the
// navbar lifts off, turns and opens across the screen as the new page fades in, then dissolves.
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
    shape.innerHTML = `<path d="${HEX}" vector-effect="non-scaling-stroke"/>`
    Object.assign(shape.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${size}px`, height: `${size}px` })
    document.body.appendChild(shape)

    // From the mark to the middle of the screen, big enough to frame it, turning a sixth of a turn.
    const dx = window.innerWidth / 2 - (from.left + size / 2)
    const dy = window.innerHeight / 2 - (from.top + size / 2)
    const scale = (Math.max(window.innerWidth, window.innerHeight) * 0.9) / size
    const animation = shape.animate(
      [
        { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 0.9 },
        { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) scale(${scale * 0.35}) rotate(40deg)`, opacity: 0.55, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(60deg)`, opacity: 0 },
      ],
      { duration: 750, easing: 'cubic-bezier(0.3, 0.6, 0.2, 1)' },
    )
    const done = () => shape.remove()
    animation.onfinish = done
    animation.oncancel = done
    return () => animation.cancel()
  }, [pathname])

  return null
}

export default PageShift
