// One project card in the home page's "Selected work" grid. The whole card is one link to the
// project's page (ProjectPage.tsx). The first card is "featured": full width, bigger picture and title.

import { Link } from 'react-router'
import type { Project } from '../../data/projects.ts'
import Icon from '../../components/Icon.tsx'
import CardPhotos from './CardPhotos.tsx'

// turn, load, onDone: the card's photos, which change by themselves (CardPhotos.tsx, Projects.tsx).
interface ProjectCardProps {
  project: Project
  featured: boolean
  turn: number
  load: boolean
  onDone: () => void
}

function ProjectCard({ project, featured, turn, load, onDone }: ProjectCardProps) {
  const cover = project.images?.[0]
  const tech = project.cardTech ?? project.tech.slice(0, 4)

  return (
    // data-project-slug: coming back from a project's page, the home page scrolls to its card.
    <article className={featured ? 'work-card work-card--feature' : 'work-card'} data-project-slug={project.slug}>
      <Link className="work-card-link" to={`/projects/${project.slug}`}>
        {cover && <CardPhotos project={project} featured={featured} turn={turn} load={load} onDone={onDone} />}
        <div className="work-copy">
          {project.context && <p className="eyebrow">{project.context}</p>}
          <h3>{project.title}</h3>
          <p>{project.summary ?? project.problem}</p>
          {project.highlight && (
            <p className="work-highlight">
              <Icon name="spark" size={14} /> {project.highlight}
            </p>
          )}
          <ul className="inline-tech" aria-label="Technology">
            {tech.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <span className="case-link">
            View project <span aria-hidden="true">↗</span>
          </span>
        </div>
      </Link>
    </article>
  )
}

export default ProjectCard
