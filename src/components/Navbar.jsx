import { useState } from 'react'
import ThemeToggle from './ThemeToggle.jsx'

const links = [
  ['#about', 'About'],
  ['#syswatch', 'Syswatch'],
  ['#projects', 'Projects'],
  ['#skills', 'Skills'],
  ['#creds', 'Credentials'],
  ['#contact', 'Contact'],
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <div className="topbar" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="bar">
        <a className="brand" href="#top">Christian Fiel Valerio</a>
        <nav>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="site-links"
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <div id="site-links" className={open ? 'links open' : 'links'}>
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
            ))}
          </div>
          <ThemeToggle />
        </nav>
      </div>
    </div>
  )
}
