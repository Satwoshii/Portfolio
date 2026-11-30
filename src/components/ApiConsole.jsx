import { useState } from 'react'
import { apiSamples } from '../data/portfolio.js'

export default function ApiConsole() {
  const [active, setActive] = useState(0)
  const sample = apiSamples[active]

  return (
    <div>
      <div className="console mono" role="group" aria-label="Sample API responses">
        <div className="routes">
          {apiSamples.map((item, i) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {/* key remounts the block so the fade replays */}
        <pre key={active}>{sample.body}</pre>
        <div className="st">{sample.status}</div>
      </div>
      <p className="note">Sample responses in the style of the Syswatch API. Not live data.</p>
    </div>
  )
}
