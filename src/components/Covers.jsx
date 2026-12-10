// Drawn project covers. Replace with screenshots by setting image in data/portfolio.js.
function Arrow({ both }) {
  return (
    <svg className="arrow" width="40" height="16" viewBox="0 0 40 16" aria-hidden="true">
      <path d="M2 8H38" className="flow" />
      <path d={both ? 'M9 2L2 8l7 6M31 2l7 6-7 6' : 'M31 2l7 6-7 6'} />
    </svg>
  )
}

export function ArchitectureCover() {
  return (
    <div
      className="arch"
      role="img"
      aria-label="A Flutter mobile app and Flutter desktop apps for students, teachers and admins, with a local SQLite store, connect to a PHP API backed by MariaDB."
    >
      <div className="arch-clients">
        <div className="node"><b>Mobile app</b><span>Flutter</span></div>
        <div className="node"><b>Desktop apps</b><span>Student, teacher, admin · SQLite</span></div>
      </div>
      <Arrow />
      <div className="node core"><b>PHP API</b><span>78 routes</span></div>
      <Arrow />
      <div className="node"><b>MariaDB</b><span>local server</span></div>
    </div>
  )
}

export function Cover({ project }) {
  if (project.image) {
    return <img className="cover" src={project.image} alt={`${project.title} screenshot`} />
  }
  if (project.cover === 'sync') {
    return (
      <div className="cover sync" aria-hidden="true">
        <span>Flutter</span>
        <Arrow both />
        <span>Firebase</span>
      </div>
    )
  }
  return (
    <div className="cover site" aria-hidden="true">
      <div><i /><b /><b /><p><em /><em /><em /></p></div>
    </div>
  )
}
