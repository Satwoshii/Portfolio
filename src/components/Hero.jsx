import { extras } from '../data/portfolio.js'
import ApiConsole from './ApiConsole.jsx'

export default function Hero() {
  return (
    <header className="hero">
      <div>
        <span className="status"><i />Full-Stack Developer | Web & Mobile</span>
        <h1>From frontend interfaces to backend architecture.</h1>
        <p className="lead">
          I work across the development stack, 
          building responsive interfaces, developing APIs, managing databases, and 
          connecting everything into functional applications.
        </p>
        <div className="btns">
          <a className="btn" href="#projects">See my work</a>
          <a className="btn alt" href="#contact">Hire me</a>
          {extras.resume && (
            <a className="btn alt" href={extras.resume} download>Download resume</a>
          )}
        </div>
      </div>
      <ApiConsole />
    </header>
  )
}
