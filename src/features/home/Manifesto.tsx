// The manifesto, after "What we build": why Axihex, in one statement. Very large type over the
// stars, lighting up word by word as you scroll through it (CSS scroll-driven animation, global.css
// "Manifesto"; without it, or with animations off, the words are simply there). Under it, what
// building like owners means, and a quiet way to the rest of who Axihex is (the About page,
// /studio). Text: manifesto in src/data/identity.ts.

import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { manifesto } from '../../data/identity.ts'

function Manifesto() {
  let index = 0
  return (
    <section id="why" className="section manifesto" aria-labelledby="why-title">
      <p className="eyebrow">Why Axihex</p>
      <h2 id="why-title" className="manifesto__statement">
        {manifesto.lines.map((line) => (
          <span key={line} className="manifesto__line">
            {line.split(' ').map((word) => {
              const i = index++
              const lit = manifesto.accent.includes(word)
              return (
                <span key={i} className={lit ? 'manifesto__word manifesto__word--lit' : 'manifesto__word'} style={{ '--i': i } as CSSProperties}>
                  {word}{' '}
                </span>
              )
            })}
          </span>
        ))}
      </h2>
      <p className="manifesto__philosophy">{manifesto.note}</p>
      <Link to="/studio" className="forward-link manifesto__more">
        Identity, purpose &amp; vision <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}

export default Manifesto
