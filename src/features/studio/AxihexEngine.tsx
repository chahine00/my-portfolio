// The Axihex engine, on the Studio page (StudioEngine.tsx). What goes in on the left (ideas, needs, opportunities),
// the Axihex hexagon in the middle, and what comes out on the right (our products, client
// software, published notes), joined by lines with light flowing along them.
//
// On arrival it powers up: the hexagon lights, the lines draw themselves in, then out, and the
// tiles pop in, before the light starts running. After that the core sends out a slow pulse.
//
// Interactive:
// Everything it leads to is on the Studio page itself:
// - Point at (or focus) an input: its line lights up, the light runs faster, the hexagon flashes as
//   the light reaches it, then the three outputs glow in turn. A click or tap goes to how we think
//   (the lenses, below). The outputs only light up when pointed at: they lead nowhere.
// - With a mouse, the hexagon and its rings lean a little toward the pointer.
// - The hexagon is a way in: clicking it goes to the five pillars' honeycomb, right below.
// - Once the pillar nodes are out (below), clicking one opens that pillar in the honeycomb.
//
// Scrolling down turns it into the five pillars: its section (StudioEngine.tsx) sets --p as it
// scrolls away (0 at the start, 1 once it's mostly gone). The inputs and outputs slide in and fade,
// the hexagon grows a little, and five pillar nodes come out around it.
// Drawn on a 1000 × 620 grid: the SVG uses it directly, the HTML labels use % of it (and cqw, so
// everything scales together). Looks: global.css, under "Axihex engine".

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import Icon from '../../components/Icon.tsx'
import type { IconName } from '../../components/iconNames.ts'
import { pillars } from '../../data/identity.ts'
import { profile } from '../../data/profile.ts'
import { openPillar } from '../about/pillarEvents.ts'
import { BACK_AT_TOP_EVENT } from '../../utils/goToTop.ts'

const W = 1000
const H = 620
const CX = 500
const CY = 310

// A pointy-top hexagon of radius r around the center.
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = ((-90 + 60 * k) * Math.PI) / 180
    return `${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

const CORE_R = 128
// The hexagon's six corners (clockwise from the top), for the gem's facets and rivets.
const corner = (k: number, r = CORE_R) => {
  const a = ((-90 + 60 * k) * Math.PI) / 180
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const
}
// The six facets (center to each side), lit from the top left: how much light each one catches.
const FACET_LIGHT = [0.09, 0.03, 0, 0.02, 0.06, 0.14]
const facet = (k: number) => {
  const [x1, y1] = corner(k)
  const [x2, y2] = corner(k + 1)
  return `${CX},${CY} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`
}
// The lens in the middle, and the Axihex mark (the logo's hexagon with a dot) inside it.
const LENS_R = CORE_R * 0.64
const MARK_Y = CY - 24
const mark = Array.from({ length: 6 }, (_, k) => {
  const a = ((-90 + 60 * k) * Math.PI) / 180
  return `${(CX + 15 * Math.cos(a)).toFixed(1)},${(MARK_Y + 15 * Math.sin(a)).toFixed(1)}`
}).join(' ')
// The hexagon's left and right corners (where the lines join it).
const CORE_LEFT = CX - CORE_R * Math.cos(Math.PI / 6)
const CORE_RIGHT = CX + CORE_R * Math.cos(Math.PI / 6)

// The rows, shared by both sides: each input faces the output across from it (Ideas →
// Our products, Needs → Client software, Opportunities → Published notes): both words sit on top, the input's
// right over its dot, the output's right over its tile, on the same line. The lines are exact
// mirror images: from each dot into the hexagon, and from the hexagon out to the point across from
// the dot, inside the tile (that last stretch hidden behind it). The tile hangs TILE_DROP below
// its line, so its top is level with the top of the dot's glow (15.5 units over the line): with
// the same gap over the tile as over the dot (global.css), the two words then sit on the same
// line, as close to their tile as to their dot. The line plugs into the upper part of the tile's
// side.
const ROWS = [150, 310, 470]
const OUT_X = 840
const IN_X = W - OUT_X
const TILE_DROP = 47 - 15.5
// The small "In →" / "Out →" over each column, above the top row's words.
const SIDE_LABEL_Y = 48
// How far each line runs flat out of a dot or into a tile, and out of or into the hexagon.
const BEND_OUTER = 150
const BEND_CORE = 110

// What goes in (each leads to the Explore pillar) and what comes out.
const inputs = [
  { label: 'Ideas' },
  { label: 'Needs' },
  { label: 'Opportunities' },
]
// What comes out: the things the studio produces, one per line of work (the cards at the top of
// the page name the categories: Axihex Originals, Client work, Studio notes). "Out" reads as
// finished things, so these say what's made, not which part of Axihex makes it. Shown, not
// links: nothing here leaves the Studio page.
const outputs: { label: string; icon: IconName }[] = [
  { label: 'Our products', icon: 'box' },
  { label: 'Client software', icon: 'briefcase' },
  { label: 'Published notes', icon: 'book' },
]


const inPath = (row: number) => {
  const y = ROWS[row]
  return `M${IN_X} ${y} C${IN_X + BEND_OUTER} ${y}, ${CORE_LEFT - BEND_CORE} ${CY}, ${CORE_LEFT} ${CY}`
}
const outPath = (row: number) => {
  const y = ROWS[row]
  return `M${CORE_RIGHT} ${CY} C${CORE_RIGHT + BEND_CORE} ${CY}, ${OUT_X - BEND_OUTER} ${y}, ${OUT_X} ${y}`
}

// The five pillar nodes: a ring around the hexagon, Explore at the top, then clockwise.
const NODE_R = 238
const nodes = pillars.map((pillar, k) => {
  const a = ((-90 + 72 * k) * Math.PI) / 180
  return { pillar, x: CX + NODE_R * Math.cos(a), y: CY + NODE_R * Math.sin(a) }
})

// A spot on the grid, as the HTML's position, plus how far it is from the center (for the nodes,
// which come out of the hexagon).
const at = (x: number, y: number, extra: Record<string, string | number> = {}) =>
  ({
    left: `${(x / W) * 100}%`,
    top: `${(y / H) * 100}%`,
    '--to-cx': `${((CX - x) / W) * 100}cqw`,
    '--to-cy': `${((CY - y) / W) * 100}cqw`,
    ...extra,
  }) as CSSProperties

// One layer of the drawing: an <svg> on the 1000 × 620 grid, filling the engine's box.
function Layer({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      className={className ? `engine__layer ${className}` : 'engine__layer'}
      viewBox={`0 0 ${W} ${H}`}
      focusable="false"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

// What's lit: an input ('in', row) or an output ('out', row), the core, or nothing.
type Hot = { side: 'in' | 'out'; row: number } | 'core' | null

function AxihexEngine() {
  const [hot, setHot] = useState<Hot>(null)
  const engineRef = useRef<HTMLDivElement>(null)

  // Brought back to the top (the navbar's Home link, the back-to-top button): power up again (a new
  // key rebuilds the drawing, which replays its entrance).
  const [run, setRun] = useState(0)
  useEffect(() => {
    const replay = () => {
      setHot(null)
      setRun((n) => n + 1)
    }
    window.addEventListener(BACK_AT_TOP_EVENT, replay)
    return () => window.removeEventListener(BACK_AT_TOP_EVENT, replay)
  }, [])

  // The runners (the light along the lines) move on a 1000 × 620 runway scaled to the drawing:
  // "--es" is one unit of the grid in pixels.
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    const measure = () => engine.style.setProperty('--es', (engine.clientWidth / W).toFixed(4))
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(engine)
    return () => resized.disconnect()
  }, [run])

  const isHot = (side: 'in' | 'out', row: number) =>
    hot !== null && hot !== 'core' && hot.side === side && hot.row === row

  // The lean toward the pointer: --mx / --my from -1 to 1 across the drawing (mouse only).
  function lean(event: PointerEvent<HTMLDivElement>) {
    const engine = engineRef.current
    if (!engine || event.pointerType !== 'mouse') return
    const box = engine.getBoundingClientRect()
    engine.style.setProperty('--mx', (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3))
    engine.style.setProperty('--my', (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3))
  }
  function unlean() {
    engineRef.current?.style.setProperty('--mx', '0')
    engineRef.current?.style.setProperty('--my', '0')
  }

  // Pointing (mouse), focus and a tap all light the same thing; leaving puts it back. The hexagon
  // only lights (it's a link of its own).
  const lightUp = (value: Hot) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHot(value)
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHot(null)
    },
    onFocus: () => setHot(value),
    onBlur: () => setHot(null),
  })

  // An input: lights up, and a click or tap goes to how we think (below on this page).
  const inputPart = (row: number) => ({
    ...lightUp({ side: 'in', row }),
    onClick: () => document.getElementById('approach')?.scrollIntoView({ behavior: 'smooth' }),
  })

  // An output: lights up when pointed at (mouse only), nothing more.
  const outputPart = (row: number) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHot({ side: 'out', row })
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHot(null)
    },
  })

  return (
    <div className="engine-wrap" key={run}>
      <div
        ref={engineRef}
        className={`engine${hot ? ' engine--hot' : ''}${hot === 'core' ? ' engine--core' : ''}${
          hot && hot !== 'core' && hot.side === 'in' ? ' engine--feeding' : ''
        }`}
        onPointerMove={lean}
        onPointerLeave={unlean}
      >
        {/* The drawing, as a stack of layers on the same 1000 × 620 grid (each an <svg> filling the
            box, in the order they're drawn). Every part that moves all the time (the glow, the rings,
            the pulse, the middle hexagon's breath, the running light) is its own layer and moves as a
            whole, so the browser only slides or fades it, without redrawing the rest of the drawing
            (the blurred glow of the hexagon above all) on every frame. That keeps scrolling smooth. */}
        <span className="engine__layer engine__glow" aria-hidden="true" />
        {/* Two dashed rings, turning slowly in opposite directions. */}
        <span className="engine__layer engine__rings" aria-hidden="true">
          <Layer className="engine__ring">
            <circle cx={CX} cy={CY} r="178" />
            {/* A spark riding the ring as it turns. */}
            <circle className="engine__spark" cx={CX + 178 * Math.cos(-2.4)} cy={CY + 178 * Math.sin(-2.4)} r="3.2" />
          </Layer>
          <Layer className="engine__ring engine__ring--outer">
            <circle cx={CX} cy={CY} r="246" />
            <circle className="engine__spark engine__spark--alt" cx={CX + 246 * Math.cos(0.9)} cy={CY + 246 * Math.sin(0.9)} r="3.6" />
          </Layer>
        </span>

        {/* In and out: the lines, then the light running along them (its own layer). All six run in
            step: the pulses on the three inputs reach the hexagon together just as the next ones
            leave it on the three outputs, so it reads as one light flowing through, left to right. */}
        <Layer className="engine__links">
          <defs>
            {/* The lines brighten toward the core: dim where they start, cyan where they plug in. */}
            <linearGradient id="engine-line-in" gradientUnits="userSpaceOnUse" x1={IN_X} y1="0" x2={CORE_LEFT} y2="0">
              <stop style={{ stopColor: 'var(--e-line)' }} />
              <stop offset="1" style={{ stopColor: 'var(--accent-2)' }} />
            </linearGradient>
            <linearGradient id="engine-line-out" gradientUnits="userSpaceOnUse" x1={CORE_RIGHT} y1="0" x2={OUT_X} y2="0">
              <stop style={{ stopColor: 'var(--accent-2)' }} />
              <stop offset="1" style={{ stopColor: 'var(--e-line)' }} />
            </linearGradient>
          </defs>
          {ROWS.map((y, row) => (
            <g key={`in-${y}`} className={isHot('in', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__line engine__line--in" d={inPath(row)} pathLength={100} style={{ '--row': row } as CSSProperties} />
            </g>
          ))}
          {ROWS.map((y, row) => (
            <g key={`out-${y}`} className={isHot('out', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__line engine__line--out" d={outPath(row)} pathLength={100} style={{ '--row': row } as CSSProperties} />
            </g>
          ))}
        </Layer>
        <Layer className="engine__links engine__flows">
          {ROWS.map((y, row) => (
            <g key={`in-${y}`} className={isHot('in', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__flow" d={inPath(row)} pathLength={100} />
            </g>
          ))}
          {ROWS.map((y, row) => (
            <g key={`out-${y}`} className={isHot('out', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__flow" d={outPath(row)} pathLength={100} />
            </g>
          ))}
        </Layer>

        {/* The same light, where the browser can move a part along a path (most today): short glowing
            dashes, two to a line, each its own small layer travelling along the line's curve. Drawn
            once and only moved, where the dashes above are redrawn, glow and all, on every frame
            (global.css shows one or the other). */}
        <div className="engine__layer engine__links engine__runners" aria-hidden="true">
          <div className="engine__runway">
            {(['in', 'out'] as const).flatMap((side) =>
              ROWS.map((y, row) =>
                [0, 1].map((half) => (
                  <span
                    key={`${side}-${y}-${half}`}
                    className={isHot(side, row) ? 'engine__runner engine__runner--hot' : 'engine__runner'}
                    style={{ offsetPath: `path('${side === 'in' ? inPath(row) : outPath(row)}')`, '--half': half } as CSSProperties}
                  />
                )),
              ),
            )}
          </div>
        </div>

        {/* The pulse: two waves going out from the hexagon, one after the other. */}
        <span className="engine__layer engine__pulses" aria-hidden="true">
          <Layer className="engine__pulse">
            <polygon points={hex(CORE_R)} />
          </Layer>
          <Layer className="engine__pulse engine__pulse--late">
            <polygon points={hex(CORE_R)} />
          </Layer>
        </span>

        {/* The core: a cut gem. A glassy hexagon lit from the top left, with six facets, a
            gradient rim and a fine bevel; two sockets where the lines plug in, and rivets at its
            corners; in the middle, a dark lens with the Axihex mark over the name. A glint of light
            sweeps across it now and then (its own layer). */}
        <span className="engine__layer engine__core" aria-hidden="true">
          <span className="engine__layer engine__lean">
            <Layer>
              <defs>
                <radialGradient id="engine-glass" cx="0.36" cy="0.26" r="0.85">
                  <stop style={{ stopColor: 'var(--e-glass-1)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--e-glass-2)' }} />
                </radialGradient>
                <linearGradient id="engine-rim" x1="0" y1="0" x2="1" y2="1">
                  <stop style={{ stopColor: 'var(--accent-2)' }} />
                  <stop offset="0.5" style={{ stopColor: 'var(--accent)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--e-rim-end)' }} />
                </linearGradient>
                <linearGradient id="engine-lens-rim" x1="0" y1="0" x2="0" y2="1">
                  <stop style={{ stopColor: 'var(--e-lens-hi)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--accent)' }} />
                </linearGradient>
                <linearGradient id="engine-word" x1="0" y1="0" x2="1" y2="0">
                  <stop style={{ stopColor: 'var(--text)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--e-word-end)' }} />
                </linearGradient>
              </defs>
              <polygon className="engine__hex engine__hex--outer" points={hex(CORE_R)} />
              <g className="engine__facets">
                {FACET_LIGHT.map((light, k) => (
                  <polygon key={k} points={facet(k)} fillOpacity={light} />
                ))}
              </g>
              <polygon className="engine__bevel" points={hex(CORE_R * 0.91)} />
            </Layer>
            <Layer className="engine__breathe">
              <polygon className="engine__hex engine__hex--mid" points={hex(CORE_R * 0.8)} />
            </Layer>
            <Layer>
              <polygon className="engine__lens" points={hex(LENS_R)} />
              <polygon className="engine__mark" points={mark} />
              <circle className="engine__mark-dot" cx={CX} cy={MARK_Y} r="4.2" />
              {/* The name, as the wordmark (the same as in the navbar and footer): an outline in the
                  lens's color under it, then the letters, thickened by an outline of their own. */}
              {['engine__name engine__name--halo', 'engine__name engine__name--bold'].map((className) => (
                <text key={className} className={className} x={CX} y={CY + 16} textAnchor="middle" dominantBaseline="central">
                  {profile.brand}
                </text>
              ))}
              {/* Under the name, engraved small: what the engine is, between two fine rules. */}
              <g className="engine__subline">
                <line x1={CX - 52} y1={CY + 44} x2={CX - 34} y2={CY + 44} />
                <text x={CX} y={CY + 44} textAnchor="middle" dominantBaseline="central">
                  STUDIO
                </text>
                <line x1={CX + 34} y1={CY + 44} x2={CX + 52} y2={CY + 44} />
              </g>
              {/* The sockets where the lines plug in, and a rivet at each corner. */}
              {[CORE_LEFT, CORE_RIGHT].map((x) => (
                <g key={x} className="engine__port">
                  <circle cx={x} cy={CY} r="8" />
                  <circle className="engine__port-dot" cx={x} cy={CY} r="3.4" />
                </g>
              ))}
              {Array.from({ length: 6 }, (_, k) => {
                const [x, y] = corner(k)
                return <circle key={k} className="engine__rivet" cx={x} cy={y} r="3" />
              })}
            </Layer>
            <span className="engine__shine" />
          </span>
        </span>

        {/* The hexagon, as a way in: down to the five pillars. */}
        <Link
          to="/studio#pillars"
          className="engine__core-link"
          style={at(CX, CY)}
          aria-label="Look inside Axihex: the five pillars"
          {...lightUp('core')}
        />

        {/* What goes in: a dot at the start of each line, its word right over it, facing the tile and
            its word across from it. */}
        <div className="engine__side engine__side--in">
          {/* Over the column: which way it goes (in, then out: one flow, left to right). */}
          <span className="engine__side-label" style={at(IN_X, SIDE_LABEL_Y)} aria-hidden="true">
            In <span className="engine__side-arrow">→</span>
          </span>
          {inputs.map((input, row) => (
            <button
              key={input.label}
              type="button"
              className={isHot('in', row) ? 'engine__input is-hot' : 'engine__input'}
              style={at(IN_X, ROWS[row], { '--row': row })}
              {...inputPart(row)}
            >
              <span className="engine__dot" aria-hidden="true" />
              <span className="engine__input-word">{input.label}</span>
            </button>
          ))}
        </div>

        {/* What comes out: a tile with its icon, the name over it (like the inputs' words). */}
        <div className="engine__side engine__side--out">
          {/* Over the column: which way it goes (in, then out: one flow, left to right). */}
          <span className="engine__side-label" style={at(OUT_X, SIDE_LABEL_Y)} aria-hidden="true">
            Out <span className="engine__side-arrow">→</span>
          </span>
          {outputs.map((item, row) => (
            <div
              key={item.label}
              className={isHot('out', row) ? 'engine__output engine__output--still is-hot' : 'engine__output engine__output--still'}
              style={at(OUT_X, ROWS[row] + TILE_DROP, { '--row': row })}
              {...outputPart(row)}
            >
              <span className="engine__tile" aria-hidden="true">
                <Icon name={item.icon} size={28} />
              </span>
              <span className="engine__output-word">{item.label}</span>
            </div>
          ))}
        </div>

        {/* The five pillars, coming out of the hexagon as the section scrolls away. Clicking one (once
            they're out) opens it in the honeycomb right below. A pointer shortcut: the honeycomb's
            own tabs are the accessible way to the pillars. */}
        {nodes.map(({ pillar, x, y }, k) => (
          <button
            key={pillar.word}
            type="button"
            className="engine__node"
            style={at(x, y, { '--k': k })}
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => {
              openPillar(k)
              document.getElementById('pillars')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <span className="engine__node-hex">
              <Icon name={pillar.icon} size={18} />
            </span>
            <span className="engine__node-word">{pillar.word}</span>
          </button>
        ))}
      </div>

    </div>
  )
}

export default AxihexEngine
