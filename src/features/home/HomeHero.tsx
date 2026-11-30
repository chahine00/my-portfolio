// The home page's hero, centered: what Axihex is and the headline, then the Axihex engine
// (AxihexEngine.tsx: what goes in, the hexagon, what comes out) with its caption, the two ways in,
// and a nudge down to the studio. As it scrolls away, the engine turns into the five pillars, which the
// next section (About.tsx) takes over. Text: src/data/profile.ts.

import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { profile } from '../../data/profile.ts'
import GradientText from '../../components/GradientText.tsx'
import AxihexEngine from './AxihexEngine.tsx'
import { hasProducts } from '../products/shownProducts.ts'

function HomeHero() {
  const heroRef = useRef<HTMLElement>(null)

  // The turn runs over a stretch of scroll: from the hero's top, over 80% of its height (on phones,
  // 48%: the screen is short, so the turn into the pillars happens while the hexagon is still on
  // it). A long stretch, so the turn is slow enough to watch; the stage holds back more to match,
  // and the hero keeps room under it (global.css, --hold-k and --span-gap).
  // Where the browser can drive animations from the scroll (most today), it plays the whole turn
  // itself between --hero-top and --hero-top + --span (global.css), and a scroll step here only
  // checks where it is, to set a class or two along the way. Elsewhere this also sets --p, the turn's progress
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
    const update = () => {
      frame = 0
      const p = Math.min(Math.max((window.scrollY - top) / Math.max(span, 1), 0), 1)
      if (!scrollDriven) {
        const next = p.toFixed(3)
        if (next !== lastP) hero.style.setProperty('--p', (lastP = next))
      }
      // Turning: started. Turned: the inputs, outputs and lines have faded. Pillars: the pillar
      // nodes are out, so they can be clicked (before that they're hidden in the hexagon).
      const nextStage = `${p > 0.02}${p > 0.36}${p > 0.65}`
      if (nextStage === stage) return
      stage = nextStage
      hero.classList.toggle('engine-hero--turning', p > 0.02)
      hero.classList.toggle('engine-hero--turned', p > 0.36)
      hero.classList.toggle('engine-hero--pillars', p > 0.65)
    }
    // Where the hero starts and how long the turn is, only when the layout changes (reading them
    // while scrolling is slow). A pixel's difference is rounding: rewriting them for that would
    // restart the browser's animations in the middle of a scroll.
    const measure = () => {
      const box = hero.getBoundingClientRect()
      const nextTop = Math.round(box.top + window.scrollY)
      const nextSpan = Math.round(box.height * (phone.matches ? 0.48 : 0.8))
      if (Math.abs(nextTop - top) > 1) hero.style.setProperty('--hero-top', `${(top = nextTop)}px`)
      if (Math.abs(nextSpan - span) > 1) hero.style.setProperty('--span', `${(span = nextSpan)}px`)
      update()
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(hero)
    resized.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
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
    const observer = new IntersectionObserver(([entry]) => hero.classList.toggle('engine-hero--asleep', !entry.isIntersecting))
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
        <AxihexEngine />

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
          <Link to="/#contact" state={{ topic: 'project' }} className="button button-outline">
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
