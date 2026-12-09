// The Studio page's axihex.build(…) line under What we build: a line of "code" that keeps typing
// what Axihex builds, as the value it brings. Its own component, so each typed letter updates only
// this line (not the whole page), and it only types while on screen. Screen readers get the list
// once. Looks: global.css (.hero__code, .build-code).

import { useEffect, useRef, useState } from 'react'
import { buildPhrases } from '../../data/identity.ts'
import { longestOf, useTypingLoop } from './typing.ts'

function BuildCode() {
  const ref = useRef<HTMLParagraphElement>(null)
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    const line = ref.current
    if (!line) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: '100px 0px' })
    observer.observe(line)
    return () => observer.disconnect()
  }, [])
  const typed = useTypingLoop(buildPhrases, onScreen)

  return (
    <p ref={ref} className={`hero__code build-code${onScreen ? ' build-code--live' : ''}`} aria-label={`Axihex builds ${buildPhrases.join(', ')}`}>
      <span className="hero__code-ghost" aria-hidden="true">
        &gt; axihex.build('{longestOf(buildPhrases)}')
      </span>
      <span aria-hidden="true">
        <span className="hero__code-prompt">&gt;</span> axihex.build(<span className="hero__code-string">'{typed}</span>
        <span className="hero__code-caret" />
        <span className="hero__code-string">'</span>)
      </span>
    </p>
  )
}

export default BuildCode
