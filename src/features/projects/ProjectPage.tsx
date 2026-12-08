// The page for ONE project (a "case study"), at /projects/<slug>.
// Every part below only appears if that project has the data for it.

import { useLayoutEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { projects } from '../../data/projects.ts'
import Gallery from '../../components/Gallery.tsx'
import ScrollUpBack from '../../components/ScrollUpBack.tsx'
import ReadingProgress from '../../components/ReadingProgress.tsx'
import BackLink from '../../components/BackLink.tsx'
import BackRow from '../../components/BackRow.tsx'
import { useBack } from '../../utils/pageHistory.ts'
import { useDocumentTitle } from '../../utils/useDocumentTitle.ts'
import { projectDescription, projectTitle } from '../../data/seo.ts'
import { rememberProjectLeft } from './projectReturn.ts'

function ProjectPage() {
  // useParams reads the ":slug" part of the URL (see the <Route> in App.tsx).
  const { slug } = useParams()
  const index = projects.findIndex((project) => project.slug === slug)
  const project = projects[index]
  const navigate = useNavigate()
  useDocumentTitle(project ? projectTitle(project) : 'Project not found', {
    description: project && projectDescription(project),
    noindex: !project,
  })

  // Leaving this page (any way: a link, or the phone's back gesture): remember the project, so the
  // home page can open at its card when that's where you land (HomePage.tsx). A layout effect, so
  // it's saved before the home page decides where to scroll.
  useLayoutEffect(() => {
    if (!slug) return
    return () => rememberProjectLeft(slug)
  }, [slug])

  // "All projects" (top, bottom, and the button that shows when you scroll up on phones): back to
  // the Projects section of the home page, at this project's card, so you carry on from here.
  function goBack() {
    navigate('/#projects', { state: { returnToProject: slug } })
  }

  // "Back to …" at the top: the page you came from. Back to the home page: at this project's card,
  // like "All projects", when you left the home page from its Work section.
  const back = useBack(`/projects/${slug}`, '/')
  function goBackToPast() {
    if (back.path === '/' && back.homeSection === 'projects') back.go({ state: { returnToProject: slug } })
    else back.go()
  }

  // Start at the top whenever you open a project (including via Previous/Next links).
  useLayoutEffect(() => {
    // 'instant': skip the smooth scrolling set in global.css, so the page opens at the top
    // instead of gliding up from where the previous page was.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [slug])

  if (!project) {
    return (
      <section className="section">
        <h1>Project not found</h1>
        <p>This project doesn't exist or was removed.</p>
        <BackLink back={back} onClick={goBackToPast} />
      </section>
    )
  }

  const previous = projects[index - 1]
  const next = projects[index + 1]

  // The small facts shown under the title. Only the ones this project has.
  const facts = [
    { label: 'Role', value: project.role },
    { label: 'When', value: project.period },
    { label: 'Team', value: project.team },
    { label: 'Status', value: project.status },
  ].filter((fact) => fact.value)

  // Split the overview into paragraphs wherever there's an empty line.
  const paragraphs = project.overview ? project.overview.split(/\n\s*\n/) : []

  return (
    <article className="section project-page page-enter" key={project.slug}>
      {/* Back to the page you came from (src/utils/pageHistory.ts), and "Back to Work" (all projects) beside it
          unless that's where Back goes already (came from the home page's Work section: Back
          returns to this project's card there). */}
      <BackRow
        back={back}
        onBack={goBackToPast}
        allLabel="Back to Work"
        onAll={goBack}
        showAll={!(back.path === '/' && back.homeSection === 'projects')}
      />

      <header className="project-page__header">
        {project.context && <p className="eyebrow">{project.context}</p>}
        <h1>{project.title}</h1>
        <p className="project-page__lead">{project.problem}</p>

        {facts.length > 0 && (
          <dl className="project-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {(project.liveUrl || project.githubUrl) && (
          <div className="project-page__links">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="button">
                {project.liveLabel ?? 'Live demo'}
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" className="button button-outline">
                View code
              </a>
            )}
          </div>
        )}
      </header>

      {/* key={project.slug} gives each project a fresh gallery, starting at photo 1. */}
      {project.images && project.images.length > 0 && (
        <Gallery key={`gallery-${project.slug}`} images={project.images} title={project.title} descriptions={project.imageDescriptions} />
      )}

      {project.metrics && (
        <ul className="metrics">
          {project.metrics.map((metric) => (
            <li key={metric.label} className="card">
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </li>
          ))}
        </ul>
      )}

      {project.result && <p className="project-card__result project-page__result">{project.result}</p>}

      {paragraphs.length > 0 && (
        <section className="project-page__block">
          <h2>Overview</h2>
          {paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </section>
      )}

      {project.built && (
        <section className="project-page__block">
          <h2>What was built</h2>
          <ul className="check-list">
            {project.built.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      )}

      {project.features && (
        <section className="project-page__block">
          <h2>Key features</h2>
          <ul className="check-list">
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      )}

      {project.challenges && (
        <section className="project-page__block">
          <h2>Challenges &amp; solutions</h2>
          <div className="challenges">
            {project.challenges.map((item) => (
              <div className="card" key={item.challenge}>
                <p>
                  <strong>Challenge:</strong> {item.challenge}
                </p>
                <p>
                  <strong>Solution:</strong> {item.solution}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {project.learnings && (
        <section className="project-page__block">
          <h2>Lessons learned</h2>
          <ul className="check-list">
            {project.learnings.map((learning) => (
              <li key={learning}>{learning}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="project-page__block">
        <h2>Tech stack</h2>
        <ul className="tags">
          {project.tech.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      </section>

      {project.note && <p className="project-page__note">{project.note}</p>}

      {/* Previous project | All projects | Next project (phones: All projects under the other two). */}
      <nav className="post__nav post__nav--three" aria-label="More projects">
        {previous ? (
          <Link to={`/projects/${previous.slug}`} className="post__nav-prev" title={previous.title}>
            <span className="post__nav-label"><b aria-hidden="true">←</b> Previous project</span>
            <span className="post__nav-title">{previous.title}</span>
          </Link>
        ) : (
          <span className="post__nav-prev" />
        )}
        <button type="button" className="button button-outline post__nav-all" onClick={goBack}>
          All projects
        </button>
        {next ? (
          <Link to={`/projects/${next.slug}`} className="post__nav-newer" title={next.title}>
            <span className="post__nav-label">Next project <b aria-hidden="true">→</b></span>
            <span className="post__nav-title">{next.title}</span>
          </Link>
        ) : (
          <span className="post__nav-newer" />
        )}
      </nav>

      {/* Phones, in the middle of the page: the same way back, under the thumb when you scroll up. */}
      <ReadingProgress />
      <ScrollUpBack key={`back-${project.slug}`} label={back.label} onClick={goBackToPast} />
    </article>
  )
}

export default ProjectPage
