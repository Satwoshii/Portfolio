import { extras, skillBoard } from '../data/portfolio.js'

export default function About() {
  return (
    <section className="tinted" id="about">
      <div className="wrap section stack wide-gap">
        <div className="split">
          <div>
            <h2 className="reveal">About me</h2>
            {extras.photo && <img className="photo" src={extras.photo} alt="Christian Fiel" />}
          </div>
          <div className="about-text">
            <p>
              I’m Christian Fiel Valerio, a freelance full-stack developer and a fourth-year BSIT
              student in Mobile and Web Application at National University Clark in Mabalacat City.
            </p>
            <p className="muted">
              My strength is the backend: APIs, database design and offline sync. I also do frontend
              development with React, and mobile development with Flutter and React Native (Expo).
            </p>
          </div>
        </div>

        <div className="columns" id="skills">
          {skillBoard.map((column) => (
            <div className="column reveal" key={column.title}>
              <h3 className={column.color}>{column.title}</h3>
              {column.cards.map(([name, text]) => (
                <div className="skill" key={name}><b>{name}</b><p>{text}</p></div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
