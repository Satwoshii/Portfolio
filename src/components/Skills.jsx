import { skills } from '../data/portfolio.js'

export default function Skills() {
  return (
    <section id="skills">
      <h2>Skills</h2>
      <table className="table">
        <tbody>
          {skills.map(([name, use]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{use}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
