import { skills } from '../data/portfolio.js'

export default function Skills() {
  return (
    <section id="skills">
      <h2>Skills</h2>
      <ul className="bento">
        {skills.map(([name, use]) => (
          <li className="tile" key={name}>
            <h3>{name}</h3>
            <p>{use}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
