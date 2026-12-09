// The home page's hero: the Axihex Canvas. Not a summary of Axihex but a way into it: a full-screen
// living structure (AxihexCanvas.tsx) with the headline over it, and the invitation to go further.
// The hero is taller than the screen and its stage stays pinned while you scroll the first stretch:
// the structure separates and the words slide and fade (late, so a headline still being read can be finished), then the next section comes up. It builds itself again each time the navbar's Home link (or the back-to-top button)
// brings you back. Looks: global.css, under "Axihex Canvas".

import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { profile } from '../../data/profile.ts'
import { heroLine, heroTour } from '../../data/identity.ts'
import AxihexCanvas, { type CanvasControl } from './AxihexCanvas.tsx'
import { hasProducts } from '../products/shownProducts.ts'
import { BACK_AT_TOP_EVENT } from '../../utils/goToTop.ts'

// The headline's timeline, in seconds from when it starts (global.css, "Status codes"):
//   0     "The future" is there from the start (it comes in with the rest of the hero, and stays)
//   1.2   "is not found." writes in, word by word (a word every 0.22s), whole by about 2.1
//   2.8   (after a moment to read it) a window, "GET /future · 404 Not Found", comes over "not
//         found.", shuts, and "not found." types back in (3.7 → 4.25), then its 404 tag (4.3)
//   4     "It's" writes in
//   4.3   a window, "POST /future · 201 Created", sits where "created." goes, shuts, and "created."
//         types in (5.2 → 5.6), then its green 201 tag (5.8). The whole line reads by about 5.6s.
// The rest after "The future" plays again each time you come back to the top, and once on its own
// if you stay there a while (only once: moving text that keeps coming back is hard to read, and
// gets in the way of those who want it to stay still).
const WORD = 0.22 // between two words writing in
const LETTER = 0.035 // between two letters of a word writing in
const T = { is: 1.2, nfWindow: 2.8, its: 4, createdWindow: 4.3 }
// How long after arriving it plays again by itself, once (if the page is still at the top).
const REPLAY_MS = 20000

// Letters that write in, word by word from "at" (seconds): each a quick rise out of a blur.
// With "gradient", they carry the accent → cyan gradient (GradientText's --p) from "from" to "to".
function Written({ text, at, gradient }: { text: string; at: number; gradient?: [number, number] }) {
  const letters = [...text]
  let word = 0
  let j = 0
  return (
    <>
      {letters.map((ch, i) => {
        if (ch === ' ') {
          word += 1
          j = 0
          return ' '
        }
        const style = {
          '--at': `${(at + word * WORD + j++ * LETTER).toFixed(3)}s`,
          ...(gradient && { '--p': gradient[0] + ((gradient[1] - gradient[0]) * i) / Math.max(letters.length - 1, 1) }),
        } as React.CSSProperties
        return (
          <span key={i} className={gradient ? 'nf__w grad__l' : 'nf__w'} style={style}>
            {ch}
          </span>
        )
      })}
    </>
  )
}

// One word of the headline that arrives through a status code (see the h1 below): a small
// browser window (method, /future, the code and its name) sits where the word goes, shuts, and the
// word types in, then a small tag with the code stays after it. "start" is when its window opens,
// in seconds; every step after it follows from that. With "writeAt", the word has written in
// before (word by word, from that second): the window comes over it, and it types back in. With
// "gradientFrom", the letters carry on the gradient of the line (GradientText's --p).
function StatusWord({
  word,
  method,
  code,
  label,
  start,
  gradientFrom,
  ok = false,
  writeAt,
}: {
  word: string
  method: string
  code: string
  label: string
  start: number
  gradientFrom?: number
  ok?: boolean
  writeAt?: number
}) {
  const letters = [...word]
  // For the first writing: when each letter writes in (its word, then its place in the word).
  let w = 0
  let j = 0
  const writeTimes = letters.map((ch) => {
    if (ch === ' ') {
      w += 1
      j = 0
      return 0
    }
    return (writeAt ?? 0) + w * WORD + j++ * LETTER
  })
  return (
    <>
      <span
        className={['nf', ok && 'nf--ok', writeAt !== undefined && 'nf--first'].filter(Boolean).join(' ')}
        style={{ '--t0': `${start}s` } as React.CSSProperties}
      >
        {letters.map((ch, i) => (
          <span
            key={i}
            className={gradientFrom === undefined ? 'nf__ch' : 'nf__ch grad__l'}
            style={
              {
                '--i': i,
                ...(writeAt !== undefined && { '--at': `${writeTimes[i].toFixed(3)}s` }),
                ...(gradientFrom !== undefined && {
                  '--p': gradientFrom + ((1 - gradientFrom) * i) / Math.max(letters.length - 1, 1),
                }),
              } as React.CSSProperties
            }
          >
            {ch}
          </span>
        ))}
        <span className="nf__cursor" aria-hidden="true" />
        <span className="nf__window" aria-hidden="true">
          <span className="nf__bar">
            <i />
            <i />
            <i />
            <span className="nf__url">
              {method} /future
            </span>
          </span>
          <span className="nf__code">
            {code}
            <small>{label}</small>
          </span>
        </span>
      </span>
      <span className={ok ? 'hcode hcode--ok' : 'hcode'} style={{ '--t0': `${start}s` } as React.CSSProperties} aria-hidden="true">
        {ok && <i className="hcode__dot" />}
        {code}
      </span>
    </>
  )
}

function HomeHero() {
  const heroRef = useRef<HTMLElement>(null)
  // How far the hero has scrolled away, 0 → 1: read by the canvas every frame, and set on the
  // hero as --p for the words (global.css).
  const progress = useRef(0)

  // Brought back to the top: a new key builds the structure again, out of nothing.
  const [run, setRun] = useState(0)
  // The tour under the shapes: which shape is showing (the canvas says), and a way to ask it for one.
  const [step, setStep] = useState(0)
  const canvasControl = useRef<CanvasControl | null>(null)
  const tour = heroTour[step] ?? heroTour[0]
  // The headline's own replays (a new key plays its writing and windows again): with the structure
  // above, when you scroll back up to the very top, and by itself once, REPLAY_MS after arriving.
  const [titleRun, setTitleRun] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let id = 0
    const tick = () => {
      // Only when it can be seen: the page at the top and the tab open. Otherwise, look again soon.
      if (document.visibilityState === 'visible' && progress.current < 0.02) setTitleRun((n) => n + 1)
      else id = window.setTimeout(tick, 2000)
    }
    id = window.setTimeout(tick, REPLAY_MS)
    return () => window.clearTimeout(id)
  }, [])
  useEffect(() => {
    const replay = () => {
      setRun((n) => n + 1)
      setTitleRun((n) => n + 1)
    }
    window.addEventListener(BACK_AT_TOP_EVENT, replay)
    return () => window.removeEventListener(BACK_AT_TOP_EVENT, replay)
  }, [])

  // The scroll's progress through the pinned stretch, at most once a frame.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    let frame = 0
    let last = ''
    let away = false
    // The space behind the page (SpaceJourney.tsx): its stars come in as the hero ends.
    const space = document.querySelector<HTMLElement>('.space')
    const update = () => {
      frame = 0
      const box = hero.getBoundingClientRect()
      const pin = hero.firstElementChild as HTMLElement | null
      const travel = Math.max(1, box.height - (pin?.offsetHeight ?? 0))
      const p = Math.min(Math.max(-box.top / travel, 0), 1)
      progress.current = p
      // Scrolled away and back up to the very top: the headline plays again.
      if (p > 0.3) away = true
      else if (p === 0 && away) {
        away = false
        setTitleRun((n) => n + 1)
      }
      const value = p.toFixed(3)
      if (value !== last) {
        hero.style.setProperty('--p', (last = value))
        space?.style.setProperty('--hero-p', value)
        // The star layers exist only from the hero's last stretch on (global.css): big layers a
        // phone would otherwise keep drawn under the hero's animation.
        space?.classList.toggle('space--sky', p > 0.75)
        // Light mode's blueprint (global.css) opens out as soon as the sculpture starts to fly apart.
        space?.classList.toggle('space--paper', p > 0.01)
        // The "more below" line has faded out by then (global.css): its running light rests.
        hero.classList.toggle('canvas-hero--past', p > 0.25)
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
        <AxihexCanvas key={run} progress={progress} onStep={setStep} control={canvasControl} />

        {/* The tour: what the shape showing means, in one line that leads to where it lives on the
            site, and a dot per shape (the one showing lit) to go to any of them. Comes in once the
            headline has had its moment (global.css, .hero-tour). */}
        <nav className="hero-tour" aria-label="What Axihex does">
          <Link
            key={step}
            to={tour.products && hasProducts ? '/#products' : tour.to}
            state={tour.state}
            className="hero-tour__card"
          >
            <strong className="hero-tour__title">{tour.title}</strong>
            <span className="hero-tour__text">
              {tour.text} <span aria-hidden="true">→</span>
            </span>
          </Link>
          <div className="hero-tour__dots">
            {heroTour.map((item, i) => (
              <button
                key={item.title}
                type="button"
                className="hero-tour__dot"
                aria-label={item.title}
                aria-current={i === step || undefined}
                onClick={() => canvasControl.current?.jump(i)}
              >
                <i />
              </button>
            ))}
          </div>
        </nav>

        <div className="canvas-hero__text">
          <p className="eyebrow canvas-hero__label">
            {profile.brand}
            <sup className="canvas-hero__reg">®</sup> <span className="canvas-hero__dash">—</span> Independent software studio
          </p>
          {/* The headline tells its story in status codes, once, as the page opens. Line 2:
              "not found." writes in first, word by word; then a browser window comes over it, asking for the future
              ("GET /future") and getting "404 Not Found"; it shuts and "not found." types back in,
              tagged 404. Line 3: the answer, "POST /future" gets
              "201 Created"; that window shuts too and "created." types in, in the gradient, tagged
              201. The windows and codes are decoration (aria-hidden): screen readers and search
              engines read "The future is not found. It's created." With animations off, the end
              state simply shows. Looks: global.css, "Status codes". */}
          <h1 id="home-title">
            {/* "The future" stays put; what follows plays again with a new key (titleRun above). */}
            <span className="nf__still">The future</span>
            <br />
            <Fragment key={titleRun}>
              <Written text="is" at={T.is} />{' '}
              <StatusWord word="not found." method="GET" code="404" label="Not Found" start={T.nfWindow} writeAt={T.is + WORD} />
              <br />
              <span className="grad">
                {/* "It's" in the gradient's first colors, then "created." finishing it. */}
                <Written text="It’s" at={T.its} gradient={[0, 3 / 12]} />{' '}
                <StatusWord word="created." method="POST" code="201" label="Created" start={T.createdWindow} gradientFrom={5 / 12} ok />
              </span>
            </Fragment>
          </h1>
          {/* What Axihex does, with "our own and yours" lit: both sides of the studio. */}
          <p className="canvas-hero__line">
            {heroLine.split(/(our own and yours)/).map((part, i) =>
              part === 'our own and yours' ? (
                <em key={i} className="canvas-hero__believe">
                  {part}
                </em>
              ) : (
                part
              ),
            )}
          </p>

          <div className="hero-actions canvas-hero__actions">
            {/* Once Axihex has products to show, they lead. */}
            {hasProducts && (
              <Link to="/#products" className="button">
                See our products <span aria-hidden="true">→</span>
              </Link>
            )}
            {/* Into the world of Axihex: the Studio page (the engine, the five pillars, how we think). */}
            <Link to="/studio" className={hasProducts ? 'button button-outline' : 'button'}>
              Inside Axihex <span aria-hidden="true">↘</span>
            </Link>
            <Link to="/#contact" state={{ topic: 'project' }} className="canvas-hero__quiet">
              Build with us <span aria-hidden="true">→</span>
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
