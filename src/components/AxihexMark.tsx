import type { CSSProperties } from 'react'

// The Axihex mark: a hexagon outline (accent color) with a dot in the middle (cyan, --accent-2).
// Used in the navbar (next to the name) and in the About section. Its size and colors are set
// by the className passed in (see .brand__mark and .axihex__mark in global.css).

// signature (the navbar's mark): a second, cyan mark in pieces over it, its six edges and dot
// flying in and joining up as you scroll down the page, whole at the very end (global.css,
// "Scroll signature"). At the top of a page it isn't there, so the logo looks as always.
const CORNERS = [
  [12, 2.5],
  [20.2, 7.25],
  [20.2, 16.75],
  [12, 21.5],
  [3.8, 16.75],
  [3.8, 7.25],
]
const EDGES = CORNERS.map(([x1, y1], i) => {
  const [x2, y2] = CORNERS[(i + 1) % 6]
  // Each edge starts further out from the middle, in its own direction, and turned.
  const mx = (x1 + x2) / 2 - 12
  const my = (y1 + y2) / 2 - 12
  return { d: `M${x1} ${y1} ${x2} ${y2}`, dx: mx * 0.9, dy: my * 0.9, r: i % 2 ? -90 : 90 }
})

function AxihexMark({ className, signature = false }: { className: string; signature?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5Z" />
      <circle cx="12" cy="12" r="2.6" />
      {signature && (
        <g className="mark-sig">
          {EDGES.map((edge, i) => (
            <path
              key={i}
              d={edge.d}
              style={{ '--dx': `${edge.dx}px`, '--dy': `${edge.dy}px`, '--r': `${edge.r}deg` } as CSSProperties}
            />
          ))}
          <circle cx="12" cy="12" r="2.6" />
        </g>
      )}
    </svg>
  )
}

export default AxihexMark
