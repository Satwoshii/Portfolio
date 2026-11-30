import { Fragment } from 'react'
import ArchitectureDiagram from './ArchitectureDiagram.jsx'
import { facts } from '../data/portfolio.js'

export default function Syswatch() {
  return (
    <section id="syswatch">
      <h2>Syswatch: lab monitoring that keeps working offline</h2>
      <p>
        My capstone, formally titled “Design and Development of an ITSO Management System for
        Computer Laboratory at NU-Clark.” It helps the IT Support Office monitor and report on
        computers across six lab rooms. I was the backend and database developer on a team of five.
      </p>
      <ArchitectureDiagram />
      <dl className="facts">
        {facts.map(([term, detail]) => (
          <Fragment key={term}>
            <dt>{term}</dt>
            <dd>{detail}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
  )
}
