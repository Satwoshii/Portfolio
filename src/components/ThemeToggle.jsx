import { useLayoutEffect, useState } from 'react'

// null means "follow the device setting"
function readSavedTheme() {
  try {
    return localStorage.getItem('theme')
  } catch {
    return null
  }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(readSavedTheme)

  useLayoutEffect(() => {
    if (!theme) return
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // storage can be blocked; the toggle still works for this visit
    }
  }, [theme])

  function toggle() {
    const current =
      theme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    setTheme(current === 'dark' ? 'light' : 'dark')
  }

  return (
    <button className="toggle" type="button" onClick={toggle} aria-label="Switch color theme">
      ◐
    </button>
  )
}
