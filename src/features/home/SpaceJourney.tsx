// The journey through space, behind the home page: the hero is deep space, and as you scroll the
// background travels with you. Behind the five pillars a violet nebula comes in; at "Our
// expertise" a planet rises at the bottom of the screen (you pass close to it); the stars are there
// from the hero's end on (its sculpture flies apart into them, AxihexCanvas.tsx), and behind the
// work their two fields drift past at different speeds; at Contact it's calm again, with the
// engine's glow at the end. Every part is driven by the browser from the scroll position itself (CSS
// scroll-driven animations, "Space journey" in global.css), so it costs nothing to the page's
// script and stays smooth on phones. Where the browser can't do it, or animations are turned off,
// it simply isn't there (the page looks as before).
// In light mode only the nebula and the glow show: a planet and stars don't read on white.
// Each part is a big layer, so it only exists while its section is within a screen of being seen.

import { useEffect, useRef } from 'react'

// Each part, and the section (id) it goes with. The stars go with none: they stay from the hero's
// end to the page's. First, so the planet rises in front of them.
const parts = [
  { className: 'space__stars space__stars--far', section: '' },
  { className: 'space__stars space__stars--near', section: '' },
  { className: 'space__planet', section: 'expertise' },
  { className: 'space__core', section: 'contact' },
]

function SpaceJourney() {
  const spaceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const space = spaceRef.current
    if (!space) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          parts.forEach((part, i) => {
            if (part.section === entry.target.id) space.children[i].classList.toggle('space__part--away', !entry.isIntersecting)
          })
        }
      },
      { rootMargin: '100% 0px' },
    )
    for (const id of new Set(parts.map((part) => part.section).filter(Boolean))) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={spaceRef} className="space" aria-hidden="true">
      {parts.map((part) => (
        <div key={part.className} className={part.className} />
      ))}
    </div>
  )
}

export default SpaceJourney
