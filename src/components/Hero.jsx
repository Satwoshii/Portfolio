import { useState } from 'react'
import { apiSamples, extras } from '../data/portfolio.js'

const rnd = (n) => Math.round((Math.random() * 2 - 1) * n)

export default function Hero() {
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState({ sticky: [0, 0, -2], count: [0, 0, 1.5] })
  const shuffle = () => setPos({ sticky: [rnd(36), rnd(28), rnd(8)], count: [rnd(36), rnd(28), rnd(8)] })
  const place = ([x, y, r]) => ({ '--dx': `${x}px`, '--dy': `${y}px`, '--r': `${r}deg` })
  const sample = apiSamples[active]

  return (
    <header className="wrap hero">
      <div className="hero-text">
        <span className="status">Full-Stack Developer | Web &amp; Mobile</span>
        <h1>From frontend interfaces to <em>backend architecture.</em></h1>
        <p className="lead">
          I work across the development stack, building responsive interfaces, developing APIs,
          managing databases, and connecting everything into functional applications.
        </p>
        <div className="btns">
          <a className="btn" href="#work">See my work</a>
          <a className="btn alt" href="#contact">Start a project</a>
          {extras.resume && <a className="btn alt" href={extras.resume} download>Download resume</a>}
        </div>
      </div>

      <div className="board">
        <div className="pin api">
          <div className="api-head">
            <span>Sample API response</span>
            <span className="ok">{sample.status}</span>
          </div>
          <div className="routes">
            {apiSamples.map((item, i) => (
              <button key={item.label} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                {item.label}
              </button>
            ))}
          </div>
          <pre key={active}>{sample.body}</pre>
        </div>
        <div className="pin sticky" style={place(pos.sticky)}>
          <strong>Open to freelance work</strong>
          <span>Solo or with a team.</span>
        </div>
        <div className="pin count" style={place(pos.count)}>
          <strong>78</strong>
          <span>PHP API routes built for Syswatch</span>
        </div>
        <ul className="pin chips">
          {['React', 'Flutter', 'Expo', 'PHP', 'MariaDB', 'Firebase'].map((t) => <li key={t}>{t}</li>)}
        </ul>
        <button className="shuffle" type="button" onClick={shuffle}>Shuffle</button>
      </div>
    </header>
  )
}
