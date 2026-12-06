// "The Axihex difference", after the work: why Axihex, in one statement, the brand's strongest after
// the hero. Very large type over the stars, lighting up word by word as you scroll through it (CSS
// scroll-driven animation, global.css "Manifesto"; without it, or with animations off, the words are
// simply there). Under it, the reason in one sentence and three short principles: no long
// explanations, the statement carries the section. Text: manifesto in src/data/identity.ts.

import type { CSSProperties } from 'react'
import { manifesto } from '../../data/identity.ts'
import AxihexMark from '../../components/AxihexMark.tsx'

function Manifesto() {
  let index = 0
  return (
    <section id="why" className="section manifesto" aria-labelledby="why-title">
      <p className="eyebrow">{manifesto.label}</p>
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
      <ul className="manifesto__principles">
        {manifesto.principles.map((principle) => (
          <li key={principle}>
            <AxihexMark className="manifesto__mark" />
            {principle}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Manifesto
