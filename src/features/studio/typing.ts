// A line of "code" that types itself: each phrase in turn, a pause to read it, deleted, then the
// next one. Used by the Studio page's axihex.build(…) line (BuildCode.tsx).
import { useEffect, useRef, useState } from 'react'

// Returns the text typed so far. People who turn off animations just see the first phrase.
// "active": false pauses it (off screen: no work at all), and it carries on from where it was.
export function useTypingLoop(phrases: string[], active = true) {
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [text, setText] = useState(reduceMotion ? phrases[0] : '')
  // Where it is, kept across pauses.
  const at = useRef({ phrase: 0, length: 0, deleting: false, started: false })

  useEffect(() => {
    if (reduceMotion || !active) return
    const state = at.current
    let timer: number

    function step() {
      const full = phrases[state.phrase % phrases.length]
      state.length += state.deleting ? -1 : 1
      setText(full.slice(0, state.length))

      let delay = state.deleting ? 35 : 75 // deleting is faster than typing
      if (!state.deleting && state.length === full.length) {
        state.deleting = true
        delay = 1800 // a pause, so the finished phrase can be read
      } else if (state.deleting && state.length === 0) {
        state.deleting = false
        state.phrase = (state.phrase + 1) % phrases.length
        delay = 400
      }
      timer = window.setTimeout(step, delay)
    }

    timer = window.setTimeout(step, state.started ? 200 : 600)
    state.started = true
    return () => window.clearTimeout(timer)
  }, [phrases, reduceMotion, active])

  return text
}

// The longest phrase: the line keeps room for it, so nothing moves while it types.
export const longestOf = (phrases: string[]) => phrases.reduce((a, b) => (b.length > a.length ? b : a))
