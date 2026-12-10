// The five pillars of Axihex, as a honeycomb: the Axihex hexagon in the middle and a hexagon per
// pillar around it (Explore at the top left, then clockwise: Build, Showcase, Share, Grow). The sixth
// cell, on the left, is the visitor's: "Your idea" opens the Contact form. Growth feeds new ideas.
//
// The pillars are tabs: choosing one (click, hover with a mouse, or arrow keys) shows its panel on
// the right (below on phones), with a link to where that pillar lives on this site. While nobody
// has touched it and it's on screen, it moves to the next pillar by itself every few seconds.
// The cycle: a soft light runs around the ring of cells, one after another (Explore → Build → Showcase →
// Share → Grow → Your idea → Explore again), so the pillars read as a life cycle. With it, a line of
// light runs around the center, in the gap between it and the cells, passing each one as it lights.
// At rest the cells float in a slow wave. Visitors who turn off animations get it still.
// The first time it comes on screen, the cells open out of the center one after another.
// Text: src/data/identity.ts. Looks: global.css, under "pillar hive".

import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { pillars } from '../../data/identity.ts'
import AxihexMark from '../../components/AxihexMark.tsx'
import Icon from '../../components/Icon.tsx'
import { OPEN_PILLAR_EVENT } from './pillarEvents.ts'

// The honeycomb, in % of the hive's width (cqw), around its center. PITCH: from one cell's center to
// its neighbor's (a cell's width plus the gap); ROW: the height between two rows of cells.
const PITCH = 32
const ROW = PITCH * 0.866
// Clockwise from the top left: the five pillars, then the visitor's cell on the left.
const spots = [
  { x: -PITCH / 2, y: -ROW },
  { x: PITCH / 2, y: -ROW },
  { x: PITCH, y: 0 },
  { x: PITCH / 2, y: ROW },
  { x: -PITCH / 2, y: ROW },
  { x: -PITCH, y: 0 },
]
// "--to-cx"/"--to-cy": the way back to the center, where the cells start when they open out.
const place = (spot: { x: number; y: number }, i: number) =>
  ({
    left: `calc(50cqw + ${spot.x}cqw)`,
    top: `calc(46cqw + ${spot.y}cqw)`,
    '--i': i,
    '--to-cx': `${-spot.x}cqw`,
    '--to-cy': `${-spot.y}cqw`,
  }) as CSSProperties

// The orbit: the ring in the gap around the center cell (halfway to its neighbors), as a hexagon
// in the hive's units (1 = 1cqw, center at 50, 46). It starts at Explore's side and goes clockwise,
// one side per cell, so the light passes the cells in the order they light up (global.css).
const ORBIT_R = PITCH / 2 / 0.866
const orbit =
  [-150, -90, -30, 30, 90, 150, 210]
    .map((deg, n) => {
      const a = (deg * Math.PI) / 180
      return `${n ? 'L' : 'M'} ${(50 + ORBIT_R * Math.cos(a)).toFixed(2)} ${(46 + ORBIT_R * Math.sin(a)).toFixed(2)}`
    })
    .join(' ') + ' Z'

// The orbit's line of light, as a train of short glowing pieces moving along it (global.css,
// hive__runner): each its own small layer, so nothing is redrawn as it runs, and together they bend
// round the corners like the line. The line is 0.9 of the orbit's 6 sides; at the start its middle
// is just past the start (0.02 of a side), as in the line's own animation. "f": where each piece
// starts, as a share of the way round.
const RUNNERS = 8
const runnerStarts = Array.from({ length: RUNNERS }, (_, k) => {
  const f = 0.02 / 6 - 0.45 / 6 + ((k + 0.5) * 0.9) / 6 / RUNNERS
  return (f + 1) % 1
})

// How long each pillar shows by itself (also the progress bar's length, --hive-step in CSS).
const STEP_MS = 3400

// The whole opening (the last cell starts 0.7s in and takes 1.5s, global.css), and a moment more.
const OPENING_MS = 2350

// With a mouse, a pillar opens only once the pointer rests on it this long (in milliseconds), so
// sweeping across the honeycomb on the way to the card doesn't change the card. A click is instant.
const HOVER_INTENT_MS = 280

// One pillar's text in the panel: its number, word, statement, text, examples and link.
function panelBody(pillar: (typeof pillars)[number], i: number) {
  return (
    <>
      <p className="hive-panel__count">
        <span className="hive-panel__icon" aria-hidden="true">
          <Icon name={pillar.icon} size={18} />
        </span>
        Pillar 0{i + 1} <span aria-hidden="true">/ 0{pillars.length}</span>
      </p>
      <h3 className="hive-panel__word">{pillar.word}</h3>
      <p className="hive-panel__statement">{pillar.statement}</p>
      <p className="hive-panel__text">{pillar.text}</p>
      <ul className="hive-panel__examples">
        {pillar.examples.map((example) => (
          <li key={example}>{example}</li>
        ))}
      </ul>
      <Link to={pillar.link.to} state={pillar.link.state} className="forward-link hive-panel__link">
        {pillar.link.label} <span aria-hidden="true">→</span>
      </Link>
    </>
  )
}

function PillarHive() {
  const [active, setActive] = useState(0)
  // True until the visitor picks a pillar themselves.
  const [auto, setAuto] = useState(true)
  // Set once the visitor clicks (or taps, or uses the keys on) a pillar, not on hover: they're
  // reading, so the honeycomb goes quiet (global.css, hive--reading).
  const [reading, setReading] = useState(false)
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [onScreen, setOnScreen] = useState(false)
  // Set each time the hive comes on screen: the cells open out of the center (global.css). Cleared
  // once it's fully off screen (out of sight, so the cells snap back unseen), so it opens again the
  // next time you scroll to it, from either direction.
  const [opened, setOpened] = useState(false)
  // Set once the cells have landed: their float, the twinkle and the orbit's light start only then, so
  // nothing else moves while they open (global.css, hive--settled).
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (!opened) return
    const timer = window.setTimeout(() => setSettled(true), OPENING_MS)
    return () => {
      window.clearTimeout(timer)
      setSettled(false)
    }
  }, [opened])
  const hiveRef = useRef<HTMLDivElement>(null)
  // The runners' track is 100 × 92 px, scaled to the hive: "--hs", one unit of the hive in pixels.
  useEffect(() => {
    const hive = hiveRef.current
    if (!hive) return
    const measure = () => hive.style.setProperty('--hs', (hive.clientWidth / 100).toFixed(4))
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(hive)
    return () => resized.disconnect()
  }, [])

  // A small play: clicking the Axihex hexagon in the middle sends its mark and name flying toward
  // the visitor, big in the middle of the screen (a moment's pull back first, as if from far away),
  // then back into their place. A copy flies (on top of the page, the page dimmed a little behind
  // it) while the real ones wait out of sight. global.css: "The Axihex hexagon's small play".
  const coreRef = useRef<HTMLSpanElement>(null)
  const playing = useRef(false)
  function playCore() {
    const core = coreRef.current
    if (!core || playing.current) return
    const mark = core.querySelector<SVGElement>('.hive__mark')
    const word = core.querySelector<HTMLElement>('strong')
    if (!mark || !word) return
    if (reduceMotion) {
      // Animations off: a short glow in place instead.
      core.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 700 })
      return
    }
    playing.current = true
    const markBox = mark.getBoundingClientRect()
    const wordBox = word.getBoundingClientRect()
    const left = Math.min(markBox.left, wordBox.left)
    const top = markBox.top
    const width = Math.max(markBox.right, wordBox.right) - left
    const height = wordBox.bottom - top
    const gap = wordBox.top - markBox.bottom

    // Toward the visitor: to the middle of the screen, as big as fits (most of its width, at most
    // half its height).
    const scale = Math.min((window.innerWidth * 0.78) / width, (window.innerHeight * 0.45) / height)
    const dx = window.innerWidth / 2 - (left + width / 2)
    const dy = window.innerHeight / 2 - (top + height / 2)

    // The copy: the mark and the name, drawn at their big size in the middle of the screen (so
    // they stay sharp there), and shrunk back onto the real ones to start and end.
    const fly = document.createElement('div')
    fly.className = 'hive-fly'
    fly.setAttribute('aria-hidden', 'true')
    Object.assign(fly.style, {
      left: `${window.innerWidth / 2 - (width * scale) / 2}px`,
      top: `${window.innerHeight / 2 - (height * scale) / 2}px`,
      width: `${width * scale}px`,
      height: `${height * scale}px`,
      gap: `${gap * scale}px`,
    })
    const markCopy = mark.cloneNode(true) as SVGElement
    markCopy.style.width = `${markBox.width * scale}px`
    markCopy.style.height = `${markBox.height * scale}px`
    const wordCopy = word.cloneNode(true) as HTMLElement
    wordCopy.style.fontSize = `${parseFloat(getComputedStyle(word).fontSize) * scale}px`
    fly.append(markCopy, wordCopy)
    const dim = document.createElement('div')
    dim.className = 'hive-fly-dim'
    document.body.append(dim, fly)
    core.classList.add('hive__hex-inner--away')

    const home = `translate(${-dx}px, ${-dy}px) scale(${1 / scale})`
    const glow = 'drop-shadow(0 0 18px color-mix(in srgb, var(--accent) 60%, transparent))'
    const duration = 2600
    const flight = fly.animate(
      [
        { transform: home, filter: 'none', offset: 0 },
        // A moment's pull back, as if from far away, then toward the visitor.
        { transform: `translate(${-dx}px, ${-dy}px) scale(${0.82 / scale})`, filter: 'none', offset: 0.1, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
        { transform: 'none', filter: glow, offset: 0.42 },
        { transform: 'scale(1.04)', filter: glow, offset: 0.62, easing: 'cubic-bezier(0.6, 0, 0.3, 1)' },
        { transform: home, filter: 'none', offset: 1 },
      ],
      { duration },
    )
    dim.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1, offset: 0.65 }, { opacity: 0 }], { duration })
    flight.finished
      .catch(() => {})
      .then(() => {
        fly.remove()
        dim.remove()
        core.classList.remove('hive__hex-inner--away')
        playing.current = false
      })
  }

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const hoverTimer = useRef<number | undefined>(undefined)
  const id = useId()
  // Only once the cells have landed: the progress bar starting with them cost their first frames.
  const cycling = auto && onScreen && settled && !reduceMotion

  // Only cycle while the hive is on screen.
  useEffect(() => {
    const hive = hiveRef.current
    if (!hive) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting)
        // Mostly off screen: its light and float pause (global.css, data-away). The light is redrawn
        // on every frame, which the hero's turn needs for itself.
        hive.toggleAttribute('data-away', !entry.isIntersecting)
        if (entry.isIntersecting) setOpened(true)
      },
      { threshold: 0.35 },
    )
    observer.observe(hive)
    // Fully gone (not even a pixel on screen): close it, ready to open again.
    const gone = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setOpened(false)
    })
    gone.observe(hive)
    return () => {
      observer.disconnect()
      gone.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!cycling) return
    const timer = window.setTimeout(() => {
      if (!document.hidden) setActive((current) => (current + 1) % pillars.length)
    }, STEP_MS)
    return () => window.clearTimeout(timer)
  }, [cycling, active])

  function choose(index: number) {
    window.clearTimeout(hoverTimer.current)
    setAuto(false)
    setActive(index)
  }

  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  // A pillar node clicked in the engine above (AxihexEngine.tsx): show that pillar.
  useEffect(() => {
    const open = (event: Event) => {
      const index = (event as CustomEvent<number>).detail
      setAuto(false)
      setReading(true)
      setActive(index)
    }
    window.addEventListener(OPEN_PILLAR_EVENT, open)
    return () => window.removeEventListener(OPEN_PILLAR_EVENT, open)
  }, [])

  // Arrow keys move between the pillars (around the ring), like any set of tabs.
  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    let next: number | undefined
    if (event.key in moves) next = (active + moves[event.key] + pillars.length) % pillars.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = pillars.length - 1
    if (next === undefined) return
    event.preventDefault()
    choose(next)
    setReading(true)
    tabRefs.current[next]?.focus()
  }


  return (
    <div className="hive-layout">
      <div className={`hive${opened ? ' hive--opened' : ''}${settled ? ' hive--settled' : ''}${reading ? ' hive--reading' : ''}`} ref={hiveRef}>
        {/* The orbit: a faint track around the center, and the line of light running along it.
            Under the cells, so it only shows in the gaps. */}
        <svg className="hive__orbit" viewBox="0 0 100 92" aria-hidden="true">
          <path className="hive__orbit-track" d={orbit} />
          <path className="hive__orbit-light" d={orbit} pathLength={6} />
        </svg>
        {/* The same light, where the browser can move a part along a path (most today): drawn once
            and only moved (global.css shows one or the other). */}
        <div className="hive__runway" aria-hidden="true">
          {runnerStarts.map((f, k) => (
            <span key={k} className="hive__runner" style={{ offsetPath: `path('${orbit}')`, '--f': f.toFixed(4) } as CSSProperties} />
          ))}
        </div>

        {/* The center: the Axihex mark itself. */}
        {/* Clicking it plays the small play above (playCore). A pointer toy only: the pillars are
            the way through the honeycomb, so it stays out of the keyboard order. */}
        <div className="hive__cell hive__cell--core" style={place({ x: 0, y: 0 }, 6)} aria-hidden="true" onClick={playCore}>
          <span className="hive__hex">
            <span className="hive__hex-inner" ref={coreRef}>
              <AxihexMark className="hive__mark" />
              <strong>Axihex</strong>
            </span>
          </span>
        </div>

        <div className="hive__tabs" role="tablist" aria-label="The five pillars of Axihex" onKeyDown={handleKey}>
          {pillars.map((item, i) => (
            <button
              key={item.word}
              ref={(element) => {
                tabRefs.current[i] = element
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              className={`hive__cell${i === active ? ' hive__cell--on' : ''}`}
              style={place(spots[i], i)}
              onClick={() => {
                choose(i)
                setReading(true)
              }}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse') return
                window.clearTimeout(hoverTimer.current)
                hoverTimer.current = window.setTimeout(() => choose(i), HOVER_INTENT_MS)
              }}
              onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
            >
              <span className="hive__glow" aria-hidden="true" />
              <span className="hive__hex">
                <span className="hive__hex-inner">
                  <Icon name={item.icon} size={20} />
                  <span className="hive__word">{item.word}</span>
                  <span className="hive__num">0{i + 1}</span>
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* The sixth cell: the visitor's idea, the start of the next exploration. */}
        <Link to="/#contact" state={{ topic: 'project' }} className="hive__cell hive__cell--you" style={place(spots[5], 5)}>
          <span className="hive__hex">
            <span className="hive__hex-inner">
              <span className="hive__plus" aria-hidden="true">+</span>
              <span className="hive__word">Your idea</span>
            </span>
          </span>
        </Link>
      </div>

      <div className="hive-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
        {/* Every pillar's text sits in the same spot, the others invisible, so the panel is always as
            tall as the longest one and the page below never jumps when the pillar changes. The
            chosen one is rebuilt (key) so its fade-in plays each time. */}
        <div className="hive-panel__stack">
          {pillars.map((item, i) =>
            i === active ? (
              <div key={`on-${active}`} className="hive-panel__body">
                {panelBody(item, i)}
              </div>
            ) : (
              <div key={item.word} className="hive-panel__body hive-panel__body--ghost" aria-hidden="true" inert>
                {panelBody(item, i)}
              </div>
            ),
          )}
        </div>
        {/* How long until the next pillar, while it moves by itself. */}
        {cycling && <span key={`bar-${active}`} className="hive-panel__progress" aria-hidden="true" />}
      </div>
    </div>
  )
}

export default PillarHive
