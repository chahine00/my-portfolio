// "The way we think", after the Axihex difference: the studio's philosophy and the way it works, in
// one section. Three questions (When? What? How?), each answered by one lens (Opportunity, Product
// thinking, Engineering) with its icon in a hexagon, the three joined by a line with a light travelling along it, like the orbit around
// the five pillars. Then the closing line and the way into the Studio page, where the full process,
// the founder and the philosophy live. Text: thinking in src/data/identity.ts (the Studio page's
// "How we think" uses the same three lenses, in more detail).

import { Link } from 'react-router'
import SectionTitle from '../../components/SectionTitle.tsx'
import Icon from '../../components/Icon.tsx'
import { thinking } from '../../data/identity.ts'

function HowWeThink() {
  const { home, lenses } = thinking
  return (
    <section id="thinking" className="section workflow">
      <SectionTitle label={home.label} title={home.title} accent={home.accent} />
      <ol className="workflow__steps">
        {lenses.map((lens) => (
          <li key={lens.title} className="workflow__step">
            <span className="workflow__num" aria-hidden="true">
              <Icon name={lens.icon} size={18} />
            </span>
            <span className="workflow__ask">{lens.ask}</span>
            <strong>{lens.title}</strong>
            <span>{lens.summary}</span>
          </li>
        ))}
      </ol>
      <p className="workflow__closing">{home.closing}</p>
      <Link to="/studio" className="button button-outline workflow__cta">
        Inside Axihex <span aria-hidden="true">↗</span>
      </Link>
    </section>
  )
}

export default HowWeThink
