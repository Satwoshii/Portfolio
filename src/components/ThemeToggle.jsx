import { useLayoutEffect, useState } from 'react'

// Dark is the default look. A saved choice wins.
function readSavedTheme() {
  try {
    return localStorage.getItem('theme') ?? 'dark'
  } catch {
    return 'dark'
  }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(readSavedTheme)

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // storage can be blocked; the toggle still works for this visit
    }
  }, [theme])

  function toggle() {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <button className="toggle" type="button" onClick={toggle} aria-label="Switch color theme">
      ◐
    </button>
  )
}
