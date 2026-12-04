// The proof strip, right under the hero: where the work has shipped ("Shipped to" and a small icon
// for each place), then where the studio is (src/data/identity.ts, "shippedTo" and "proof"). Few
// words, so it reads at a glance: something checkable on the first scroll, not only a promise.
// It's the section that comes up over the hero's pinned stage as the sculpture flies apart into
// the stars.

import { proof, shippedTo } from '../../data/identity.ts'
import AxihexMark from '../../components/AxihexMark.tsx'
import Icon from '../../components/Icon.tsx'

function ProofStrip() {
  return (
    <section className="proof-strip" aria-label="In short">
      <ul className="proof-strip__list">
        <li className="proof-strip__fact proof-strip__shipped">
          <span className="proof-strip__label">Shipped to</span>
          <ul className="proof-strip__places">
            {shippedTo.map((place) => (
              <li key={place.label} className="proof-strip__place">
                <Icon name={place.icon} size={14} />
                {place.label}
              </li>
            ))}
          </ul>
        </li>
        {proof.map((fact) => (
          <li key={fact} className="proof-strip__fact">
            <AxihexMark className="proof-strip__mark" />
            <span>{fact}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ProofStrip
