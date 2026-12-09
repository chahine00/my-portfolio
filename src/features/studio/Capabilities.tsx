// The five core engineering capabilities (Web, Mobile, Backend, AI, Cloud): what Axihex is focused
// on. The products it builds can vary; this focus doesn't. Shown on the Studio page as a bento grid:
// Web and Mobile wide, the other three beside each other, each tile with a small live preview of
// what it means (a browser, a phone, API calls, a chat, an uptime bar), then its name, its benefit
// as a headline and what we build. Looks: global.css, "What we build as a bento grid". The home page
// groups them under the app's layers instead (BuildSection.tsx). Text: "capabilities" in
// src/data/identity.ts.

import { useEffect, type ReactNode } from 'react'
import { capabilities, capabilitiesPrinciple } from '../../data/identity.ts'
import Icon from '../../components/Icon.tsx'
import type { IconName } from '../../components/Icon.tsx'
import { useReveal } from '../../utils/useReveal.ts'

// Each capability's preview, by its icon. Decoration only: screen readers skip it.
const previews: Partial<Record<IconName, ReactNode>> = {
  // Web: a browser window, its address and a page laid out inside.
  globe: (
    <div className="cv-web">
      <span className="cv-web__bar">
        <i />
        <i />
        <i />
        <span className="cv-web__url">yourproduct.com</span>
      </span>
      <span className="cv-web__hero" />
      <span className="cv-web__line" />
      <span className="cv-web__cards">
        <i />
        <i />
        <i />
      </span>
    </div>
  ),
  // Mobile: a phone, its apps, one of them lighting up.
  smartphone: (
    <div className="cv-phone">
      <span className="cv-phone__notch" />
      <span className="cv-phone__apps">
        {Array.from({ length: 9 }, (_, k) => (
          <i key={k} />
        ))}
      </span>
    </div>
  ),
  // Backend: requests answered, one after another.
  server: (
    <div className="cv-api">
      <span className="cv-api__rows">
        {[
          ['GET', '/orders', '200', '38ms'],
          ['POST', '/checkout', '201', '52ms'],
          ['GET', '/users/42', '200', '21ms'],
          ['PUT', '/cart', '200', '29ms'],
          ['GET', '/orders', '200', '38ms'],
          ['POST', '/checkout', '201', '52ms'],
        ].map(([method, path, code, time], k) => (
          <span key={k} className="cv-api__row">
            <b>{method}</b>
            <span>{path}</span>
            <em>{code}</em>
            <small>{time}</small>
          </span>
        ))}
      </span>
    </div>
  ),
  // AI: a question, and an answer being written.
  ai: (
    <div className="cv-chat">
      <span className="cv-chat__ask">Summarize this week’s orders</span>
      <span className="cv-chat__reply">
        <Icon name="ai" size={12} />
        <span className="cv-chat__dots">
          <i />
          <i />
          <i />
        </span>
      </span>
    </div>
  ),
  // Cloud: days of uptime, and the number.
  cloud: (
    <div className="cv-uptime">
      <span className="cv-uptime__head">
        <span className="cv-uptime__dot" /> All systems running <strong>99.9%</strong>
      </span>
      <span className="cv-uptime__bars">
        {Array.from({ length: 30 }, (_, k) => (
          <i key={k} style={{ '--k': k } as React.CSSProperties} />
        ))}
      </span>
    </div>
  ),
}

// hideTitle: the section gives it its own big title, so the small one is left out.
function Capabilities({ hideTitle = false }: { hideTitle?: boolean }) {
  const listRef = useReveal<HTMLUListElement>('.caps__item')
  // The previews only move while the grid is on screen (caps__list--live, global.css): off screen
  // their loops kept the page redrawing for nothing. Set on the element itself: nothing re-renders.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new IntersectionObserver(([entry]) => list.classList.toggle('caps__list--live', entry.isIntersecting))
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef])

  return (
    <div className="studio__block caps">
      {!hideTitle && (
        <h3 className="studio__subtitle">
          {capabilitiesPrinciple.title} <span className="studio__subtitle-muted">{capabilitiesPrinciple.accent}</span>
        </h3>
      )}
      <ul className="caps__list" ref={listRef}>
        {capabilities.map((capability) => (
          <li key={capability.title} className={`caps__item caps__item--${capability.icon}`}>
            <div className="caps__preview" aria-hidden="true">
              {previews[capability.icon]}
            </div>
            {/* Its name (with its icon), how it helps (the benefit), then what we build. */}
            <strong>
              <span className="caps__icon" aria-hidden="true">
                <Icon name={capability.icon} size={16} />
              </span>
              {capability.title}
            </strong>
            <em className="caps__benefit">{capability.benefit}</em>
            <span className="caps__text">{capability.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Capabilities
