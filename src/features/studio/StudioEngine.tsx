// The Studio page's "How Axihex works": the Axihex engine (AxihexEngine.tsx). What goes in (ideas,
// needs, opportunities), the studio in the middle, what comes out (our products, client software, published notes).
// As the section scrolls away, the engine turns into the five pillars around the hexagon, leading
// into "How we think" right below.
//
// The turn runs over a stretch of scroll: from the section's top, over 70% of its height (on phones,
// 50%): long enough to watch, short enough not to feel stuck. Where the browser can drive animations from the scroll (most today), it plays the whole turn
// itself between --hero-top and --hero-top + --span (global.css, "Axihex engine"), and this only sets
// a class or two once the scroll rests. Elsewhere it also sets --p, the turn's progress from 0 to 1,
// at most once a frame. Visitors who turn off animations keep the engine as it is.

import { useEffect, useRef, type CSSProperties } from 'react'
import SectionTitle from '../../components/SectionTitle.tsx'
import AxihexEngine from './AxihexEngine.tsx'

function StudioEngine() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const phone = window.matchMedia('(max-width: 720px)')
    const scrollDriven = CSS.supports('animation-timeline: scroll()')
    let frame = 0
    let top = -1
    let span = -1
    let lastP = ''
    let stage = ''
    let moving = 0
    const progress = () => Math.min(Math.max((window.scrollY - top) / Math.max(span, 1), 0), 1)
    const update = () => {
      frame = 0
      if (scrollDriven) return
      const next = progress().toFixed(3)
      if (next !== lastP) section.style.setProperty('--p', (lastP = next))
    }
    // Where the turn is, for what can be clicked (only once the scroll rests).
    const setStage = () => {
      const p = progress()
      // Turning: started. Turned: the inputs, outputs and lines have faded. Pillars: the pillar
      // nodes are out, so they can be clicked (before that they're hidden in the hexagon).
      const nextStage = `${p > 0.02}${p > 0.5}${p > 0.68}`
      if (nextStage === stage) return
      stage = nextStage
      section.classList.toggle('engine-hero--turning', p > 0.02)
      section.classList.toggle('engine-hero--turned', p > 0.5)
      section.classList.toggle('engine-hero--pillars', p > 0.68)
    }
    // Where the section starts and how long the turn is, only when the layout changes.
    const measure = () => {
      // The turn starts once the drawing has been fully seen: it sits in the middle of the screen
      // and the section's title has reached the navbar (on a tall phone the short drawing passes
      // the middle first). Offsets, not places on screen: those move with the turn itself.
      const pageTop = (el: HTMLElement) => {
        let y = 0
        for (let box: HTMLElement | null = el; box; box = box.offsetParent as HTMLElement | null) y += box.offsetTop
        return y
      }
      const stage = section.querySelector<HTMLElement>('.engine-hero__stage') ?? section
      const navbar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navbar-height')) || 64
      const centered = pageTop(stage) + stage.offsetHeight / 2 - window.innerHeight / 2
      const titleUp = pageTop(section) + parseFloat(getComputedStyle(section).paddingTop) - navbar
      const nextTop = Math.round(Math.max(centered, titleUp))
      const nextSpan = Math.round(section.offsetHeight * (phone.matches ? 0.5 : 0.7))
      if (Math.abs(nextTop - top) > 1) section.style.setProperty('--hero-top', `${(top = nextTop)}px`)
      if (Math.abs(nextSpan - span) > 1) section.style.setProperty('--span', `${(span = nextSpan)}px`)
      update()
      setStage()
    }
    const stopped = () => {
      moving = 0
      section.classList.remove('engine-hero--moving')
      setStage()
    }
    const onScroll = () => {
      if (moving) window.clearTimeout(moving)
      else section.classList.add('engine-hero--moving')
      moving = window.setTimeout(stopped, 160)
      if (!scrollDriven && !frame) frame = requestAnimationFrame(update)
    }
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(section)
    resized.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(moving)
      resized.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Off screen: its animations pause (the CSS's "engine-hero--asleep").
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => section.classList.toggle('engine-hero--asleep', !entry.isIntersecting), {
      rootMargin: '300px 0px',
    })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="engine"
      ref={sectionRef}
      className="engine-hero studio-engine"
      style={{ '--p': 0 } as CSSProperties}
      aria-label="How Axihex works"
    >
      <SectionTitle label="How Axihex works" title="What goes in," accent="what comes out." />
      <div className="engine-hero__stage">
        <AxihexEngine />
      </div>
    </section>
  )
}

export default StudioEngine
