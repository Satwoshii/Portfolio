import { credentials } from '../data/portfolio.js'

export default function Credentials() {
  return (
    <section id="creds">
      <div className="wrap section split">
        <div><h2 className="reveal small">Education and certifications</h2></div>
        <ul className="creds">
          {credentials.map(([title, detail]) => (
            <li key={title}><b>{title}</b><span>{detail}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
