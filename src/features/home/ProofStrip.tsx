// The proof strip, right under the hero: three short facts (src/data/identity.ts, "proof"), so a
// visitor meets something checkable on the first scroll, not only a promise. It's the section that
// comes up over the hero's pinned stage as the sculpture flies apart into the stars.

import { proof } from '../../data/identity.ts'
import AxihexMark from '../../components/AxihexMark.tsx'

function ProofStrip() {
  return (
    <section className="proof-strip" aria-label="In short">
      <ul className="proof-strip__list">
        {proof.map((fact, i) => (
          <li key={fact} className="proof-strip__fact">
            {i > 0 && <AxihexMark className="proof-strip__mark" />}
            <span>{fact}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ProofStrip
