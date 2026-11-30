import { projects } from '../data/portfolio.js'

export default function Projects() {
  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="cards">
        {projects.map((project) => (
          <article className="panel" key={project.title}>
            <h3>{project.title}</h3>
            <p>{project.summary}</p>
            {project.link && (
              <p><a href={project.link} target="_blank" rel="noreferrer">View project</a></p>
            )}
            <ul className="tags mono">
              {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
