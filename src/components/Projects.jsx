import { useState } from 'react'
import { featured, projects } from '../data/portfolio.js'
import { ArchitectureCover, Cover } from './Covers.jsx'
import ProjectModal from './ProjectModal.jsx'

const featuredProject = { ...featured, isFeatured: true }

// The title is a real <button>; its ::after stretches over the whole card,
// so clicking anywhere on the card opens the details (and it works by keyboard).
function CardTitle({ project, onOpen }) {
  return (
    <h3>
      <button type="button" className="card-open" onClick={() => onOpen(project)} aria-haspopup="dialog">
        {project.title}
      </button>
    </h3>
  )
}

function CardFooter({ project }) {
  return (
    <div className="card-foot">
      <span className="details-hint" aria-hidden="true">
        View details
        <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
      </span>
      {project.link && (
        <a className="more" href={project.link} target="_blank" rel="noreferrer">View project</a>
      )}
    </div>
  )
}

export default function Projects() {
  const [open, setOpen] = useState(null)

  return (
    <section className="ruled" id="work">
      <div className="wrap section stack">
        <div className="section-head">
          <h2 className="reveal">Selected work</h2>
          <p>A capstone system, the version that came before it, and the site you are reading. Click a project for the full story.</p>
        </div>

        <div className="cards">
          <article className="card clickable reveal">
            <ArchitectureCover />
            <div className="card-text">
              <span className="role">{featured.role}</span>
              <CardTitle project={featuredProject} onOpen={setOpen} />
              <p>{featured.summary}</p>
              <ul className="tags">{featured.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              <CardFooter project={featured} />
            </div>
          </article>

          {projects.map((project) => (
            <article className="card clickable reveal" key={project.title}>
              <Cover project={project} />
              <div className="card-text">
                <CardTitle project={project} onOpen={setOpen} />
                <p>{project.summary}</p>
                <CardFooter project={project} />
              </div>
            </article>
          ))}

          <article className="card invite reveal">
            <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="23" />
              <path d="M24 15v18M15 24h18" />
            </svg>
            <h3>Your project here</h3>
            <p>I’m open to freelance work on web and mobile.</p>
            <a className="more" href="#contact">Tell me what you need</a>
          </article>
        </div>
      </div>

      <ProjectModal project={open} onClose={() => setOpen(null)} />
    </section>
  )
}
