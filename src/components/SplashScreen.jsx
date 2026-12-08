import { useEffect, useState } from 'react'
import './SplashScreen.css'

const words = ['Web.', 'Mobile.', 'Backend.']
const INTRO_MS = 5200 // keep in step with the timings in SplashScreen.css
const EXIT_MS = 800

export default function SplashScreen({ onDone }) {
  const [leaving, setLeaving] = useState(false)

  // start the exit after the intro
  useEffect(() => {
    const timer = setTimeout(() => setLeaving(true), INTRO_MS)
    return () => clearTimeout(timer)
  }, [])

  // remove the splash after the exit animation
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(onDone, EXIT_MS)
    return () => clearTimeout(timer)
  }, [leaving, onDone])

  // no page scrolling behind the splash; Escape skips it
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setLeaving(true)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className={leaving ? 'splash leaving' : 'splash'}>
      <div className="splash-glow one" />
      <div className="splash-glow two" />
      <div className="splash-grid" />

      <div className="splash-words" aria-hidden="true">
        {words.map((word, i) => (
          <span key={word} style={{ animationDelay: `${i * 0.9}s` }}>{word}</span>
        ))}
      </div>

      <div className="splash-title">
        <p className="splash-name" aria-label="Christian Fiel Valerio">
          {['Fiel', 'Valerio'].map((part, p) => (
            <span className="splash-part" key={part} aria-hidden="true">
              {[...part].map((letter, i) => (
                <span key={i} style={{ animationDelay: `${2.8 + (p * 9 + i) * 0.05}s` }}>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </p>
        <p className="splash-role">Freelance full-stack developer</p>
      </div>

      <div className="splash-bar" />
      <button className="splash-skip" type="button" onClick={() => setLeaving(true)}>
        Skip intro
      </button>
    </div>
  )
}
