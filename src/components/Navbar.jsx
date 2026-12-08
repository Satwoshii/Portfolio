import { useState } from 'react'
import ThemeToggle from './ThemeToggle.jsx'

const links = [
  ['#work', 'Work'],
  ['#about', 'About'],
  ['#skills', 'Skills'],
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="topbar" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <nav className="wrap nav">
        <a className="brand" href="#top">Christian Fiel Valerio</a>
        <div className="nav-tools">
          <ThemeToggle />
          <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="site-links"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
          >
          <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
            <path d={open ? 'M4 1l12 12M16 1L4 13' : 'M0 1h20M0 7h20M0 13h20'} />
          </svg>
        </button>
        </div>
        <div id="site-links" className={open ? 'links open' : 'links'}>
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={close}>{label}</a>
          ))}
          <a className="hire" href="#contact" onClick={close}>Hire me</a>
        </div>
      </nav>
    </div>
  )
}
