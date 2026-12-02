// A thin gradient line at the very top of the screen that fills from left to right as you scroll
// down the page. Hidden on pages too short to scroll. The browser fills it from the scroll itself
// where it can (global.css); elsewhere it moves with a transform, set straight on the element (no
// React re-draw while scrolling).

import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  useEffect(() => {
    const scrollDriven = CSS.supports('animation-timeline: scroll()')
    let frame = 0
    function update() {
      frame = 0
      const bar = barRef.current
      if (!bar) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      bar.style.opacity = max > 200 ? '1' : '0'
      if (!scrollDriven) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    if (!scrollDriven) window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // Pages grow after they open (images load, sections reveal, "show more").
    const grown = new ResizeObserver(schedule)
    grown.observe(document.body)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      grown.disconnect()
    }
  }, [pathname])

  return <div className="scroll-progress" ref={barRef} aria-hidden="true" />
}

export default ScrollProgress
