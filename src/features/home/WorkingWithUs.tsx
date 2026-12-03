// "Working with us", before the blog and Contact: what a client project looks like, in three steps
// (src/data/identity.ts, "workSteps"), joined by a line with a light travelling along it, like the
// orbit around the five pillars. Lowers the risk of the first message: the visitor sees the way.

import { Link } from 'react-router'
import SectionTitle from '../../components/SectionTitle.tsx'
import { workSteps } from '../../data/identity.ts'

function WorkingWithUs() {
  return (
    <section id="process" className="section workflow">
      <SectionTitle label="Working with us" title="From your idea" accent="to launch." />
      <ol className="workflow__steps">
        {workSteps.map((step, i) => (
          <li key={step.title} className="workflow__step">
            <span className="workflow__num" aria-hidden="true">
              0{i + 1}
            </span>
            <strong>{step.title}</strong>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
      <Link to="/#contact" state={{ topic: 'project' }} className="button workflow__cta">
        Start a project <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}

export default WorkingWithUs
