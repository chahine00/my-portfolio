// The five core engineering capabilities (Web, Mobile, Backend, AI, Cloud): what Axihex is focused
// on. The products it builds can vary; this focus doesn't. Shown on the Studio page as a row of
// tiles (the home page groups them under the app's layers instead: BuildSection.tsx). Text:
// "capabilities" in src/data/identity.ts.

import { capabilities, capabilitiesPrinciple } from '../../data/identity.ts'
import Icon from '../../components/Icon.tsx'
import { useReveal } from '../../utils/useReveal.ts'

// hideTitle: the section gives it its own big title, so the small one is left out.
function Capabilities({ hideTitle = false }: { hideTitle?: boolean }) {
  const listRef = useReveal<HTMLUListElement>('.caps__item')

  return (
    <div className="studio__block caps">
      {!hideTitle && (
        <h3 className="studio__subtitle">
          {capabilitiesPrinciple.title} <span className="studio__subtitle-muted">{capabilitiesPrinciple.accent}</span>
        </h3>
      )}
      <ul className="caps__list" ref={listRef}>
        {capabilities.map((capability) => (
          <li key={capability.title} className="caps__item">
            <span className="caps__icon" aria-hidden="true">
              <Icon name={capability.icon} size={20} />
            </span>
            {/* Its name, how it helps (the benefit), then what we build. */}
            <strong>{capability.title}</strong>
            <em className="caps__benefit">{capability.benefit}</em>
            <span className="caps__text">{capability.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Capabilities
