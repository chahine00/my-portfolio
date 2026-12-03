// "Inside the studio" on the home page, between the work and the blog: a short look at what the
// Studio page (/studio) holds, so a visitor who scrolls past the hero still finds it: the three
// lines of work (Axihex Originals, Client work, Studio notes) and the way in. Each card is a link
// to where that line of work lives (CARD_LINKS). Kept short on
// purpose: the full story (the engine, the pillars, how we think) is on the Studio page. Text:
// offerings in src/data/identity.ts (the same as the Studio page's).

import { Link } from 'react-router'
import SectionTitle from '../../components/SectionTitle.tsx'
import Icon from '../../components/Icon.tsx'
import { offerings } from '../../data/identity.ts'
import { hasProducts } from '../products/shownProducts.ts'

// Where each card leads, by its title: our products (or, until there are some, the About page),
// the Contact form set to a new project, the blog.
const CARD_LINKS: Record<string, { to: string; state?: { topic: 'project' } }> = {
  'Axihex Originals': { to: hasProducts ? '/#products' : '/studio' },
  'Client work': { to: '/#contact', state: { topic: 'project' } },
  'Studio notes': { to: '/blog' },
}

function StudioTeaser() {
  return (
    <section id="inside" className="section studio-teaser">
      <SectionTitle label="Inside the studio" title="One studio," accent="three ways in." />
      <ul className="trait-grid trait-grid--3 studio-teaser__offerings">
        {offerings.map((offering) => {
          const link = CARD_LINKS[offering.title] ?? { to: '/studio' }
          return (
            <li key={offering.title}>
              <Link to={link.to} state={link.state} className="trait studio-teaser__card">
                <span className="trait__icon" aria-hidden="true">
                  <Icon name={offering.icon} size={20} />
                </span>
                <strong>
                  {offering.title} <span className="studio-teaser__go" aria-hidden="true">→</span>
                </strong>
                <span>{offering.text}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      <div className="studio-teaser__foot">
        <Link to="/studio" className="button button-outline">
          Learn how we work <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

export default StudioTeaser
