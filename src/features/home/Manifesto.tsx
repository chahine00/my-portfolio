// The manifesto, after "Selected work": the Axihex difference, in one statement ("Owners, not
// contractors."), very large over the stars, lighting up word by word as you scroll through it (CSS
// scroll-driven animation, global.css "Manifesto"; without it, or with animations off, the words
// are simply there). Under it, the reason (we build our own products), then three principles of
// building like owners, and a quiet way to the rest of who Axihex is (/studio). Text: manifesto
// in src/data/identity.ts.

import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { manifesto } from '../../data/identity.ts'

function Manifesto() {
  return (
    <section id="why" className="section manifesto" aria-labelledby="why-title">
      <p className="eyebrow">{manifesto.label}</p>
      <h2 id="why-title" className="manifesto__statement">
        {manifesto.statement.split(' ').map((word, i) => (
          <span
            key={i}
            className={manifesto.accent.includes(word) ? 'manifesto__word manifesto__word--lit' : 'manifesto__word'}
            style={{ '--i': i * 2 } as CSSProperties}
          >
            {word}{' '}
          </span>
        ))}
      </h2>
      <p className="manifesto__philosophy">{manifesto.lead}</p>
      <ul className="manifesto__principles">
        {manifesto.principles.map((principle) => (
          <li key={principle}>{principle}</li>
        ))}
      </ul>
      <Link to="/studio" className="forward-link manifesto__more">
        Identity, purpose &amp; vision <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}

export default Manifesto
