// A line of "code" that types itself: each phrase in turn, a pause to read it, deleted, then the
// next one. Used by the Studio page's axihex.build(…) line (StudioPage.tsx).
import { useEffect, useState } from 'react'

// Returns the text typed so far. People who turn off animations just see the first phrase.
export function useTypingLoop(phrases: string[]) {
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [text, setText] = useState(reduceMotion ? phrases[0] : '')

  useEffect(() => {
    if (reduceMotion) return
    let phrase = 0
    let length = 0
    let deleting = false
    let timer: number

    function step() {
      const full = phrases[phrase]
      length += deleting ? -1 : 1
      setText(full.slice(0, length))

      let delay = deleting ? 35 : 75 // deleting is faster than typing
      if (!deleting && length === full.length) {
        deleting = true
        delay = 1800 // a pause, so the finished phrase can be read
      } else if (deleting && length === 0) {
        deleting = false
        phrase = (phrase + 1) % phrases.length
        delay = 400
      }
      timer = window.setTimeout(step, delay)
    }

    timer = window.setTimeout(step, 600)
    return () => window.clearTimeout(timer)
  }, [phrases, reduceMotion])

  return text
}

// The longest phrase: the line keeps room for it, so nothing moves while it types.
export const longestOf = (phrases: string[]) => phrases.reduce((a, b) => (b.length > a.length ? b : a))
