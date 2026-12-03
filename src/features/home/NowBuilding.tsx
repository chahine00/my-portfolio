// "Now building", after the work: Axihex Originals still in the making (in development or coming
// soon), so the studio's own products show before they launch, honestly labeled. Blueprint cards:
// dashed outlines on a faint grid, a slow light along a progress line. Each opens its product page.
// Not there at all while there's none (src/data/products.ts: published, status "in-development" or
// "coming-soon"). Launched ones are the Products section's.

import { Link } from 'react-router'
import SectionTitle from '../../components/SectionTitle.tsx'
import Icon from '../../components/Icon.tsx'
import { statusLabel } from '../../data/products.ts'
import { labProducts } from '../products/shownProducts.ts'

function NowBuilding() {
  if (!labProducts.length) return null

  return (
    <section id="now-building" className="section building">
      <SectionTitle label="Now building" title="Axihex Originals," accent="in the making." />
      <ul className="building__grid">
        {labProducts.map((product) => (
          <li key={product.slug}>
            <Link to={`/products/${product.slug}`} className="building-card">
              <span className="building-card__top">
                <span className="building-card__icon" aria-hidden="true">
                  <Icon name={product.icon ?? 'box'} size={20} />
                </span>
                <span className="building-card__status">{statusLabel[product.status]}</span>
              </span>
              <strong className="building-card__name">{product.name}</strong>
              <span className="building-card__kind">{product.kind}</span>
              <span className="building-card__tagline">{product.tagline}</span>
              <span className="building-card__progress" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="building__note">
        Want to try one first?{' '}
        <Link to="/#contact" state={{ topic: 'feedback' }} className="forward-link">
          Tell us <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  )
}

export default NowBuilding
