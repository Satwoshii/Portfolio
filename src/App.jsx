import { useCallback, useState } from 'react'
import SplashScreen from './components/SplashScreen.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import About from './components/About.jsx'
import Projects from './components/Projects.jsx'
import Footer from './components/Footer.jsx'
import Syswatch from './components/Syswatch.jsx'
import Skills from './components/Skills.jsx'
import Credentials from './components/Credentials.jsx'
import Contact from './components/Contact.jsx'

// Show the splash once per browser tab, and not for people who prefer reduced motion
function shouldShowSplash() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !sessionStorage.getItem('splashSeen')
  } catch {
    return true
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(shouldShowSplash)

  const finishSplash = useCallback(() => {
    setShowSplash(false)
    try {
      sessionStorage.setItem('splashSeen', '1')
    } catch {
      // storage blocked: the splash will just play again next load
    }
  }, [])

  return (
    <>
      {showSplash && <SplashScreen onDone={finishSplash} />}
      {/* inert keeps keyboard focus off the page while the splash covers it */}
      <div inert={showSplash}>
        <Navbar />
        <main id="top">
          <Hero />
          <Marquee />
          <About />
          <Syswatch />
          <Projects />
          <Skills />
          <Credentials />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
