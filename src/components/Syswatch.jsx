import ArchitectureDiagram from './ArchitectureDiagram.jsx'
import { stats } from '../data/portfolio.js'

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
      <ul className="stats">
        {stats.map(([value, label]) => (
          <li className="tile" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </li>
        ))}
      </ul>
      <p className="eval">
        Evaluated by 83 respondents: 77 students, 4 teachers and 2 ITSO staff.
      </p>
    </section>
  )
}
