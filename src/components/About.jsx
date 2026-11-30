import { extras } from '../data/portfolio.js'

export default function About() {
  return (
    <section id="about">
      <h2>About me</h2>
      <div className={extras.photo ? 'about has-photo' : 'about'}>
        {extras.photo && <img src={extras.photo} alt="Christian Fiel" />}
        <div>
          <p>
            I’m Christian Fiel Valerio, a freelance full-stack developer and a fourth-year BSIT student
            in Mobile and Web Application at National University Clark in Mabalacat City.
          </p>
          <p>
            My strength is the backend: APIs, database design and offline sync. On my capstone
            team of five, I was the backend and database developer. I also do frontend
            development with React, and mobile development with Flutter and React Native (Expo). I’m familiar
            with Git and GitHub, and I have experience with agile development.
          </p>
          <p>
            I’m open to freelance work. I can work solo or with a team, and I’m willing to
            learn new languages, frameworks and databases when a project needs them.
          </p>
        </div>
      </div>
    </section>
  )
}
