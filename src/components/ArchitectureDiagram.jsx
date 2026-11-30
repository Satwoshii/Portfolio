import { useState } from 'react'

const dotPath = 'M200 182 C250 182 250 140 300 140 L470 125 L570 125'

export default function ArchitectureDiagram() {
  const [reduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  return (
    <div className="wide">
      <svg className="arch" viewBox="0 0 760 250" role="img" aria-label="Architecture: a Flutter mobile app and a Windows student app connect over the intranet to a PHP API backed by MariaDB. The Windows app keeps a local SQLite store.">
        <rect className="box" x="10" y="20" width="190" height="64" rx="10" />
        <text x="105" y="48" textAnchor="middle">Mobile app (Flutter)</text>
        <text className="s" x="105" y="68" textAnchor="middle" style={{ fontSize: 10.5 }}>email OTP · photo uploads · status</text>

        <rect className="box" x="10" y="150" width="190" height="64" rx="10" />
        <text x="105" y="178" textAnchor="middle">Windows student app</text>
        <text className="s" x="105" y="198" textAnchor="middle">SQLite · 9 local tables</text>

        <rect className="core" x="300" y="85" width="170" height="80" rx="10" />
        <text className="w" x="385" y="120" textAnchor="middle" fontWeight="600">PHP API</text>
        <text className="w" x="385" y="142" textAnchor="middle" style={{ fontSize: 12 }}>78 routes</text>

        <rect className="box" x="570" y="85" width="180" height="80" rx="10" />
        <text x="660" y="120" textAnchor="middle">MariaDB</text>
        <text className="s" x="660" y="142" textAnchor="middle">local server</text>

        <path className="ln" d="M200 182 C250 182 250 140 300 140" />
        <path className="ln" d="M200 52 C250 52 250 110 300 110" />
        <path className="ln" d="M470 125 L570 125" />

        <text className="s" x="385" y="235" textAnchor="middle">Intranet only. Offline records in SQLite sync to the server when the connection returns.</text>

        {!reduceMotion && (
          <circle r="5">
            <animateMotion dur="3.2s" repeatCount="indefinite" path={dotPath} />
          </circle>
        )}
      </svg>
    </div>
  )
}
