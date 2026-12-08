// Phones: a thin line across the very top of the screen that fills from left to right as you read a
// long page (a project, a blog post, a product), so you can tell how much is left. Only the line's
// width changes, set straight on it while scrolling (no re-render). Wider screens don't show it
// (global.css).

import { useEffect, useRef } from 'react'

function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const bar = barRef.current
      if (!bar) return
      const room = document.documentElement.scrollHeight - window.innerHeight
      const done = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0
      bar.style.transform = `scaleX(${done.toFixed(4)})`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={barRef} className="reading-progress" aria-hidden="true" />
}

export default ReadingProgress
