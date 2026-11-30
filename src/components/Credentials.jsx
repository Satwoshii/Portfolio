import { credentials } from '../data/portfolio.js'

export default function Credentials() {
  return (
    <section id="creds">
      <h2>Education and certifications</h2>
      <ul className="creds">
        {credentials.map(([title, detail]) => (
          <li key={title}>
            {title} <span>{detail}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
