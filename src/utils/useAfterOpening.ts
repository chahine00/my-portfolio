// True once the page has finished opening: it has loaded and the browser has a quiet moment (at
// most a couple of seconds later). For extras nobody sees in the first seconds (the avatar guide,
// the footer's robot): their download and start then wait until the hero's opening animation has
// had the phone to itself, instead of competing with it.
// near: an element that, once it comes within a screen of being seen, makes it true right away (the
// footer on a short page is on screen from the start, and its robot must not come late there).

import { useEffect, useState, type RefObject } from 'react'

export function afterOpening(callback: () => void) {
  let idle = 0
  let timer = 0
  const whenQuiet = () => {
    // Older Safari has no requestIdleCallback: a short wait instead.
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(callback, { timeout: 2000 })
    else timer = setTimeout(callback, 600)
  }
  if (document.readyState === 'complete') whenQuiet()
  else window.addEventListener('load', whenQuiet, { once: true })
  return () => {
    window.removeEventListener('load', whenQuiet)
    if (idle) window.cancelIdleCallback(idle)
    clearTimeout(timer)
  }
}

export function useAfterOpening(near?: RefObject<Element | null>) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (ready) return
    const done = () => setReady(true)
    const stop = afterOpening(done)
    const element = near?.current
    const observer = element
      ? new IntersectionObserver(([entry]) => entry.isIntersecting && done(), { rootMargin: '100% 0px' })
      : null
    if (element) observer!.observe(element)
    return () => {
      stop()
      observer?.disconnect()
    }
  }, [ready, near])

  return ready
}
