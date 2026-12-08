import { tools } from '../data/portfolio.js'

export default function Marquee() {
  // The list is drawn twice so the loop has no gap. Screen readers hear it once.
  return (
    <div className="marquee" role="group" aria-label="Technologies I work with">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1}>
            {tools.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        ))}
      </div>
    </div>
  )
}
