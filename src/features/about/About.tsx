// The five pillars, the heart of Axihex, on the Studio page: right after the engine
// (StudioEngine.tsx), which turns into five pillar nodes as it scrolls away; then the honeycomb
// (PillarHive.tsx) opens out of its own center, so it reads as looking inside Axihex. No paragraph: the title, then the honeycomb
// speaks for itself, each pillar leading to where it lives on the site. (What Axihex is, in words,
// opens the Studio page.)
// Text: src/data/studio.ts and src/data/identity.ts.

import { studio } from '../../data/studio.ts'
import GradientText from '../../components/GradientText.tsx'
import PillarHive from './PillarHive.tsx'

function About() {
  return (
    <section id="pillars" className="section pillars-stage" aria-labelledby="pillars-title">
      <header className="pillars-stage__head">
        <p className="eyebrow">{studio.eyebrow}</p>
        <h2 id="pillars-title" className="pillars-stage__title">
          {studio.pillarsTitle} <span className="pillars-stage__accent">
            <GradientText text={studio.pillarsAccent} />
          </span>
        </h2>
      </header>

      <PillarHive />

    </section>
  )
}

export default About
