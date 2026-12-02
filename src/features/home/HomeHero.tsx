// The home page's hero, centered: what Axihex is and the headline, then the Axihex engine
// (AxihexEngine.tsx: what goes in, the hexagon, what comes out) with its caption, the two ways in,
// and a nudge down to the studio. As it scrolls away, the engine turns into the five pillars, which the
// next section (About.tsx) takes over. Text: src/data/profile.ts.

import { useEffect, useRef, type CSSProperties, useState } from 'react'
import { Link } from 'react-router'
import { profile } from '../../data/profile.ts'
import GradientText from '../../components/GradientText.tsx'
import AxihexEngine from './AxihexEngine.tsx'
import { hasProducts } from '../products/shownProducts.ts'

function HomeHero() {
  const heroRef = useRef<HTMLElement>(null)
  const [feeding, setFeeding] = useState(false)

  // The turn runs over a stretch of scroll: from the hero's top, over all of its height (on phones,
  // 60%: the screen is short, so the turn into the pillars happens while the hexagon is still on
  // it). A long stretch, so the turn is slow enough to watch; the stage holds back more to match,
  // and the hero keeps room under it (global.css, --hold-k and --span-gap).
  // Where the browser can drive animations from the scroll (most today), it plays the whole turn
  // itself between --hero-top and --hero-top + --span (global.css), and this only sets a class or
  // two once the scroll rests. Elsewhere this also sets --p, the turn's progress
  // from 0 to 1, at most once a frame. Visitors who turn off animations keep the engine as it is.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
      if (next !== lastP) hero.style.setProperty('--p', (lastP = next))
    }
    // Where the turn is, for what can be clicked and what holds still (nothing you see move). Only
    // once the scroll rests: in the middle of it, a class restyles the hero and costs a frame.
    const setStage = () => {
      const p = progress()
      // Turning: started. Turned: the inputs, outputs and lines have faded. Pillars: the pillar
      // nodes are out, so they can be clicked (before that they're hidden in the hexagon).
      const nextStage = `${p > 0.02}${p > 0.5}${p > 0.68}`
      if (nextStage === stage) return
      stage = nextStage
      hero.classList.toggle('engine-hero--turning', p > 0.02)
      hero.classList.toggle('engine-hero--turned', p > 0.5)
      hero.classList.toggle('engine-hero--pillars', p > 0.68)
    }
    // Where the hero starts and how long the turn is, only when the layout changes (reading them
    // while scrolling is slow). A pixel's difference is rounding: rewriting them for that would
    // restart the browser's animations in the middle of a scroll.
    const measure = () => {
      // Not its place on screen: that's a few pixels off while the page's entrance slides it in.
      let nextTop = 0
      for (let box: HTMLElement | null = hero; box; box = box.offsetParent as HTMLElement | null) nextTop += box.offsetTop
      const nextSpan = Math.round(hero.offsetHeight * (phone.matches ? 0.6 : 1))
      if (Math.abs(nextTop - top) > 1) hero.style.setProperty('--hero-top', `${(top = nextTop)}px`)
      if (Math.abs(nextSpan - span) > 1) hero.style.setProperty('--span', `${(span = nextSpan)}px`)
      update()
      setStage()
    }
    const stopped = () => {
      moving = 0
      hero.classList.remove('engine-hero--moving')
      setStage()
    }
    // "Moving": while the page scrolls, and a moment after (the light on the lines holds still then).
    const onScroll = () => {
      if (moving) window.clearTimeout(moving)
      else hero.classList.add('engine-hero--moving')
      moving = window.setTimeout(stopped, 160)
      if (!scrollDriven && !frame) frame = requestAnimationFrame(update)
    }
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(hero)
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

  // Off screen: the hero's animations pause (the CSS's "engine-hero--asleep"), so the glow, the
  // pulse and the running light cost nothing while the rest of the page is read.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    // Awake a little before it comes back on screen, so nothing starts in the middle of the turn.
    const observer = new IntersectionObserver(([entry]) => hero.classList.toggle('engine-hero--asleep', !entry.isIntersecting), {
      rootMargin: '300px 0px',
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    // id="home" lets the navbar link "/#home" scroll here.
    <section id="home" ref={heroRef} className="engine-hero" style={{ '--p': 0 } as CSSProperties} aria-labelledby="home-title">
      <div className="engine-hero__text">
        <p className="eyebrow engine-hero__label">{profile.role}</p>
        <h1 id="home-title">
          {profile.headline} <GradientText text={profile.headlineAccent} />
        </h1>
      </div>

      <div className="engine-hero__stage">
        <AxihexEngine feeding={feeding} />

        {/* The two ways in, under the engine and its caption. Inside the stage, so they move with
            the engine as it holds back while scrolling (never under it), and stay clear until the
            pillars come out. */}
        <div className="hero-actions engine-hero__actions">
          {/* Once Axihex has products to show, they lead. Then the work, and building together. */}
          {hasProducts ? (
            <Link to="/#products" className="button">
              See our products <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <Link to="/#projects" className="button">
              Explore our work <span aria-hidden="true">→</span>
            </Link>
          )}
          {/* Pointed at (or reached with the keyboard): your idea goes through the engine. */}
          <Link
            to="/#contact"
            state={{ topic: 'project' }}
            className="button button-outline"
            onPointerEnter={(event) => event.pointerType === 'mouse' && setFeeding(true)}
            onPointerLeave={() => setFeeding(false)}
            onFocus={(event) => event.currentTarget.matches(':focus-visible') && setFeeding(true)}
            onBlur={() => setFeeding(false)}
          >
            Build with us
          </Link>
        </div>
      </div>

      <div className="engine-hero__after">
        {/* Down to the five pillars, right below. */}
        <Link to="/#studio" className="engine-hero__discover">
          Discover the studio
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </Link>
      </div>
    </section>
  )
}

export default HomeHero
