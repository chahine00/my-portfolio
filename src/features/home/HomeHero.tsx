// The home page's hero: the Axihex Canvas. Not a summary of Axihex but a way into it: a full-screen
// living structure (AxihexCanvas.tsx) with the headline over it, and the invitation to go further.
// The hero is taller than the screen and its stage stays pinned while you scroll the first stretch:
// the structure separates and the words fade, then the next section comes up. It builds itself again each time the navbar's Home link (or the back-to-top button)
// brings you back. Looks: global.css, under "Axihex Canvas".

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { profile } from '../../data/profile.ts'
import { heroLine } from '../../data/identity.ts'
import GradientText from '../../components/GradientText.tsx'
import AxihexCanvas from './AxihexCanvas.tsx'
import { hasProducts } from '../products/shownProducts.ts'
import { BACK_AT_TOP_EVENT } from '../../utils/goToTop.ts'

function HomeHero() {
  const heroRef = useRef<HTMLElement>(null)
  // How far the hero has scrolled away, 0 → 1: read by the canvas every frame, and set on the
  // hero as --p for the words (global.css).
  const progress = useRef(0)

  // Brought back to the top: a new key builds the structure again, out of nothing.
  const [run, setRun] = useState(0)
  useEffect(() => {
    const replay = () => setRun((n) => n + 1)
    window.addEventListener(BACK_AT_TOP_EVENT, replay)
    return () => window.removeEventListener(BACK_AT_TOP_EVENT, replay)
  }, [])

  // The scroll's progress through the pinned stretch, at most once a frame.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    let frame = 0
    let last = ''
    // The space behind the page (SpaceJourney.tsx): its stars come in as the hero ends.
    const space = document.querySelector<HTMLElement>('.space')
    const update = () => {
      frame = 0
      const box = hero.getBoundingClientRect()
      const pin = hero.firstElementChild as HTMLElement | null
      const travel = Math.max(1, box.height - (pin?.offsetHeight ?? 0))
      const p = Math.min(Math.max(-box.top / travel, 0), 1)
      progress.current = p
      const value = p.toFixed(3)
      if (value !== last) {
        hero.style.setProperty('--p', (last = value))
        space?.style.setProperty('--hero-p', value)
        // The star layers exist only from the hero's last stretch on (global.css): big layers a
        // phone would otherwise keep drawn under the hero's animation.
        space?.classList.toggle('space--sky', p > 0.75)
      }
    }
    // On scroll: right away, not on the next frame. The browser sends scroll events once a frame,
    // just before it runs the frame's animations, so the canvas (which draws in that same frame)
    // reads where the page is now; a frame later, the sculpture ran one frame behind the words.
    const onScroll = () => {
      cancelAnimationFrame(frame)
      update()
    }
    const onResize = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    // id="home" lets the navbar link "/#home" scroll here.
    <section id="home" ref={heroRef} className="canvas-hero" aria-labelledby="home-title">
      <div className="canvas-hero__stage">
        <AxihexCanvas key={run} progress={progress} />

        <div className="canvas-hero__text">
          <p className="eyebrow canvas-hero__label">
            {profile.brand}
            <sup className="canvas-hero__reg">®</sup> <span className="canvas-hero__dash">—</span> Independent software studio
          </p>
          <h1 id="home-title">
            The future
            <br />
            is not found.
            <br />
            <GradientText text="It’s built." />
          </h1>
          {/* What Axihex does, then whose products: "our own and yours", lit, on its own line on
              wide screens, so the two sides of the studio read at a glance. */}
          <p className="canvas-hero__line">
            {heroLine.split(' — ').map((half, i) =>
              i === 0 ? (
                <span key={half} className="canvas-hero__half">
                  {half}{' '}
                </span>
              ) : (
                <span key={half} className="canvas-hero__half">
                  — <em className="canvas-hero__believe">{half.replace(/\.$/, '')}</em>.
                </span>
              ),
            )}
          </p>

          <div className="hero-actions canvas-hero__actions">
            {/* The main path for a visitor with a project: the Contact form, set to a new project.
                Once Axihex has products to show, they lead instead, and this one comes second. */}
            {hasProducts && (
              <Link to="/#products" className="button">
                See our products <span aria-hidden="true">→</span>
              </Link>
            )}
            <Link to="/#contact" state={{ topic: 'project' }} className={hasProducts ? 'button button-outline' : 'button'}>
              Build with us <span aria-hidden="true">↗</span>
            </Link>
            {/* Into the world of Axihex: the Studio page (the engine, the five pillars, how we think). */}
            <Link to="/studio" className={hasProducts ? 'canvas-hero__quiet' : 'button button-outline'}>
              Inside Axihex <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        {/* A quiet sign that there's more below: a line with a light running down it. */}
        <span className="canvas-hero__scroll" aria-hidden="true" />
      </div>
    </section>
  )
}

export default HomeHero
