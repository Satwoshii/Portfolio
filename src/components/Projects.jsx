import { featured, projects, stats } from '../data/portfolio.js'
import { ArchitectureCover, Cover } from './Covers.jsx'

function ProjectLink({ href }) {
  if (!href) return null
  return <a className="more" href={href} target="_blank" rel="noreferrer">View project</a>
}

export default function Projects() {
  return (
    <section className="ruled" id="work">
      <div className="wrap section stack">
        <div className="section-head">
          <h2 className="reveal">Selected work</h2>
          <p>A capstone system, the version that came before it, and the site you are reading.</p>
        </div>

        <article className="card featured reveal">
          <ArchitectureCover />
          <div className="featured-text">
            <span className="role">{featured.role}</span>
            <h3>{featured.title}</h3>
            <p>{featured.summary}</p>
            <ul className="tags">{featured.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            <ProjectLink href={featured.link} />
          </div>
        </article>

        <div className="cards">
          {projects.map((project) => (
            <article className="card reveal" key={project.title}>
              <Cover project={project} />
              <div className="card-text">
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <ProjectLink href={project.link} />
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

        <ul className="stats">
          {stats.map(([value, label]) => (
            <li key={label}><strong>{value}</strong><span>{label}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
