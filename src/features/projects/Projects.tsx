// The "Selected work" section: every project in one grid, studio work first, then the founder's
// client work, then his work at previous employers. The first card is featured (full width).
// Each card's label (its "context", e.g. 'Client project') says who delivered it. Under the cards,
// one quiet line about who is behind the work, linking to the founder's page (/background).

import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { selectedProjects } from '../../data/projects.ts'
import { studio } from '../../data/studio.ts'
import { asset } from '../../utils/asset.ts'
import GradientText from '../../components/GradientText.tsx'
import ProjectCard from './ProjectCard.tsx'
import { useReveal } from '../../utils/useReveal.ts'

// The cards' photos change by themselves, one card at a time: a step every STEP_MS, and each step
// is one card's turn. With three cards, each changes every 6 seconds, 2 seconds after the one before.
const STEP_MS = 2000

function Projects() {
  const cards = selectedProjects.length
  const sectionRef = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const [load, setLoad] = useState(false)
  const [visible, setVisible] = useState(false)
  // How many cards are through with their rounds: once all are, the clock stops.
  const done = useRef(new Set<string>())
  const [allDone, setAllDone] = useState(false)
  const cardDone = useCallback(
    (slug: string) => {
      done.current.add(slug)
      if (done.current.size >= cards) setAllDone(true)
    },
    [cards],
  )

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (entry.isIntersecting) setLoad(true)
    })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || allDone) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setStep((n) => n + 1)
    }, STEP_MS)
    return () => window.clearInterval(timer)
  }, [visible, allDone])

  // The cards fade in one after another as you scroll to them (see src/utils/useReveal.ts).
  const gridRef = useReveal<HTMLDivElement>('.work-card')
  if (!selectedProjects.length) return null

  return (
    <section ref={sectionRef} id="projects" className="section work-section" aria-labelledby="work-title">
      <header className="work-heading">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2 id="work-title">
            Ideas made <GradientText text="real." />
          </h2>
        </div>
        <p>Different challenges. Different products. The same commitment to building things right.</p>
      </header>
      <div className="work-grid" ref={gridRef}>
        {selectedProjects.map((project, index) => (
          <ProjectCard
            key={project.slug}
            project={project}
            featured={index === 0}
            // How many turns this card has had: the first one after a full round of steps, so every
            // cover is seen for a while first.
            turn={Math.max(0, Math.floor((step - index) / cards))}
            load={load}
            onDone={() => cardDone(project.slug)}
          />
        ))}
      </div>
      <p className="studio__founder work-founder">
        {studio.founderNote}{' '}
        <Link to="/background" className="founder-line">
          <img src={asset('/avatar.webp')} alt="" width={28} height={28} loading="lazy" />
          <span className="founder-line__more">{studio.founderLink} →</span>
        </Link>
      </p>
    </section>
  )
}

export default Projects
