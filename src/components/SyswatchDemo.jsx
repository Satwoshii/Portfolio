import { useEffect, useRef, useState } from 'react'

// A simulated Syswatch: no server, all fake data. It shows the real flow:
// hardware check -> fault detection -> report to the API (or queue in SQLite
// when offline) -> ITSO moves the report through repair.

const PARTS = [
  ['cpu', 'CPU'], ['ram', 'RAM'], ['disk', 'Disk'], ['keyboard', 'Keyboard'],
  ['mouse', 'Mouse'], ['monitor', 'Monitor'], ['ethernet', 'Ethernet'],
]
const LABEL = Object.fromEntries(PARTS)
const SEVERITY = { keyboard: 'minor', mouse: 'minor', monitor: 'minor', ethernet: 'high', cpu: 'critical', ram: 'critical', disk: 'critical' }
const BREAKABLE = ['keyboard', 'mouse', 'ethernet', 'ram', 'disk']
const STATUSES = ['Open', 'Acknowledged', 'In progress', 'Resolved', 'Closed']
const ACTIVE = (r) => r.status !== 'Resolved' && r.status !== 'Closed'
const PC = 'LAB3-17'
const ALL_OK = Object.fromEntries(PARTS.map(([k]) => [k, true]))
const OTHER_PCS = 35 // the rest of lab 3: 33 healthy, 1 warning, 1 broken
const GRID = Array.from({ length: 36 }, (_, i) => (i === 16 ? 'me' : i === 5 ? 'warn' : i === 27 ? 'bad' : 'ok'))
const isSerious = (part) => SEVERITY[part] !== 'minor'
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export default function SyswatchDemo() {
  const [parts, setParts] = useState(ALL_OK)
  const [phase, setPhase] = useState('off') // off | checking | running | broken
  const [step, setStep] = useState(-1)
  const [server, setServer] = useState(true)
  const [queue, setQueue] = useState([])
  const [reports, setReports] = useState([])
  const [log, setLog] = useState([['info', 'Syswatch demo ready. Turn on the PC to start.']])
  const nextId = useRef(101)
  const logRef = useRef(null)

  const online = server && parts.ethernet
  const live = useRef({})
  live.current = { parts, online }

  const write = (kind, text) => setLog((l) => [...l.slice(-30), [kind, `${clock()}  ${text}`]])

  // Apply fault / recovery events to the server's reports
  function deliver(events) {
    setReports((rs) => {
      let next = [...rs]
      for (const ev of events) {
        const open = next.find((r) => r.part === ev.part && ACTIVE(r))
        if (ev.type === 'fault' && !open) {
          next = [{ id: nextId.current++, part: ev.part, severity: SEVERITY[ev.part], status: 'Open' }, ...next]
        } else if (ev.type === 'recovery' && open) {
          next = next.map((r) => (r === open ? { ...r, status: 'Resolved', auto: true } : r))
        }
      }
      return next
    })
  }

  function emit(ev) {
    if (live.current.online) {
      deliver([ev])
      write('ok', ev.type === 'fault'
        ? `POST /api/faults  ${LABEL[ev.part]} (${SEVERITY[ev.part]})  → 201 Created`
        : `POST /api/faults/recovery  ${LABEL[ev.part]} detected again  → 200 OK`)
    } else {
      setQueue((q) => [...q, ev])
      write('warn', `Server unreachable. ${ev.type === 'fault' ? 'Fault' : 'Recovery'} for ${LABEL[ev.part]} saved to local SQLite.`)
    }
  }

  // Flush the offline queue once the PC can reach the server again
  useEffect(() => {
    if (!online || queue.length === 0) return
    deliver(queue)
    write('ok', `POST /api/sync  → accepted ${queue.length}, conflicts 0`)
    setQueue([])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, queue])

  // Hardware check, one part at a time
  useEffect(() => {
    if (phase !== 'checking') return
    const t = setTimeout(() => {
      if (step < PARTS.length - 1) return setStep(step + 1)
      const faults = PARTS.map(([k]) => k).filter((k) => !live.current.parts[k])
      faults.forEach((part) => emit({ type: 'fault', part }))
      if (faults.some(isSerious)) {
        setPhase('broken')
        write('bad', `Check finished: ${PC} marked PC BROKEN.`)
      } else {
        setPhase('running')
        write('info', faults.length ? 'Check finished with a minor warning. Access granted.' : 'All checks passed. Access granted, Syswatch minimized.')
      }
    }, 320)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, step])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [log])

  function powerOn() {
    setStep(0)
    setPhase('checking')
    write('info', `${PC} started. Running hardware check (PowerShell / WMI)…`)
  }

  function togglePart(part) {
    const nowOk = !parts[part]
    setParts((p) => ({ ...p, [part]: nowOk }))
    live.current = { ...live.current, parts: { ...parts, [part]: nowOk }, online: server && (part === 'ethernet' ? nowOk : parts.ethernet) }
    if (phase !== 'running' && phase !== 'broken') return
    if (nowOk) {
      emit({ type: 'recovery', part })
    } else {
      emit({ type: 'fault', part })
      if (isSerious(part) && phase === 'running') {
        setPhase('broken')
        write('bad', `Background monitor: ${LABEL[part]} failed. ${PC} marked PC BROKEN.`)
      }
    }
  }

  function toggleServer() {
    setServer((s) => !s)
    write(server ? 'warn' : 'info', server ? 'Lab server went offline.' : 'Lab server is back online.')
  }

  function advance(id) {
    const r = reports.find((x) => x.id === id)
    const status = STATUSES[STATUSES.indexOf(r.status) + 1]
    setReports((rs) => rs.map((x) => (x.id === id ? { ...x, status } : x)))
    const route = { Acknowledged: 'staff/accept_report.php', Resolved: 'staff/mark_repaired.php' }[status]
    write('ok', route ? `POST ${route}  report_id: ${id}  → ${status.toLowerCase()}` : `Report #${id} → ${status.toLowerCase().replace(' ', '_')}`)
    if (status === 'Resolved' && !parts[r.part]) {
      setParts((p) => ({ ...p, [r.part]: true }))
      write('info', `ITSO replaced the ${/^[A-Z]+$/.test(LABEL[r.part]) ? LABEL[r.part] : LABEL[r.part].toLowerCase()} on ${PC}.`)
    }
  }

  function reset() {
    setParts(ALL_OK); setPhase('off'); setStep(-1); setServer(true); setQueue([]); setReports([])
    nextId.current = 101
    setLog([['info', 'Demo reset. Turn on the PC to start.']])
  }

  // What the admin sees comes only from synced reports, not from the PC itself
  const active = reports.filter(ACTIVE)
  const adminState = active.some((r) => r.severity !== 'minor') ? 'bad' : active.length ? 'warn' : phase === 'off' ? 'idle' : 'ok'
  const counts = { ok: 33, warn: 1, bad: 1 }
  if (adminState in counts) counts[adminState]++
  const minorNow = PARTS.filter(([k]) => !parts[k] && !isSerious(k)).map(([, l]) => l)
  const canRestart = phase === 'broken' && !PARTS.some(([k]) => !parts[k] && isSerious(k))

  return (
    <div className="demo">
      <div className="demo-grid">
        {/* ---------- student PC ---------- */}
        <div className="demo-pane">
          <div className="demo-bar"><span>Student PC app</span><b>{PC}</b></div>
          <div className={`demo-screen ${phase}`}>
            {phase === 'off' && (
              <div className="demo-center">
                <p>This PC is off.</p>
                <button type="button" className="demo-btn" onClick={powerOn}>Turn on PC</button>
              </div>
            )}
            {phase === 'checking' && (
              <ul className="demo-checks" aria-live="polite">
                {PARTS.map(([k, label], i) => (
                  <li key={k} className={i > step ? 'wait' : parts[k] ? 'pass' : `fail ${SEVERITY[k]}`}>
                    <span>{label}</span>
                    <em>{i > step ? '…' : parts[k] ? 'OK' : 'Not detected'}</em>
                  </li>
                ))}
              </ul>
            )}
            {phase === 'running' && (
              <div className="demo-center">
                {minorNow.length ? (
                  <p className="demo-msg warn"><b>{minorNow.join(' and ')} not detected</b>You can keep working. ITSO has been notified.</p>
                ) : (
                  <p className="demo-msg ok"><b>Access granted</b>Syswatch is minimized and monitoring in the background.</p>
                )}
              </div>
            )}
            {phase === 'broken' && (
              <div className="demo-center">
                <p className="demo-msg bad"><b>PC BROKEN</b>Please use another workstation and contact ITSO.</p>
                {canRestart && <button type="button" className="demo-btn" onClick={powerOn}>Restart PC</button>}
              </div>
            )}
          </div>
        </div>

        {/* ---------- ITSO admin ---------- */}
        <div className="demo-pane">
          <div className="demo-bar"><span>Staff/Admin app</span><b>Lab 3</b></div>
          <div className="demo-admin">
            <ul className="demo-counts">
              <li className="ok"><strong>{counts.ok}</strong>Healthy</li>
              <li className="warn"><strong>{counts.warn}</strong>Warning</li>
              <li className="bad"><strong>{counts.bad}</strong>Broken</li>
            </ul>
            <ul className="demo-pcs" aria-label={`Lab 3 workstations. ${PC} is ${adminState === 'idle' ? 'off' : adminState === 'ok' ? 'healthy' : adminState === 'warn' ? 'showing a warning' : 'broken'}.`}>
              {GRID.map((s, i) => <li key={i} className={s === 'me' ? `me ${adminState}` : s} />)}
            </ul>
            <div className="demo-reports">
              {reports.length === 0 && <p className="demo-empty">No reports yet. Break a part on the PC to create one.</p>}
              {reports.slice(0, 4).map((r) => (
                <div className="demo-report" key={r.id}>
                  <div>
                    <b>#{r.id} {LABEL[r.part]}</b>
                    <span className={`pm-badge ${r.severity === 'minor' ? 'warn' : 'bad'}`}>{r.severity}</span>
                  </div>
                  <div>
                    <span className="demo-status">{r.status}{r.auto ? ' (recovered)' : ''}</span>
                    {r.status !== 'Closed' && (
                      <button type="button" onClick={() => advance(r.id)}>
                        {STATUSES[STATUSES.indexOf(r.status) + 1]} →
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ---------- controls ---------- */}
      <div className="demo-controls">
        <div>
          <span className="demo-label">Break a part</span>
          <div className="demo-chips">
            {BREAKABLE.map((k) => (
              <button type="button" key={k} aria-pressed={!parts[k]} className={SEVERITY[k]} onClick={() => togglePart(k)}>
                {LABEL[k]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="demo-label">Lab server</span>
          <div className="demo-chips">
            <button type="button" className={`switch ${server ? 'on' : 'off'}`} aria-pressed={!server} onClick={toggleServer}>
              {server ? 'Online' : 'Offline'}{queue.length > 0 && ` · ${queue.length} queued`}
            </button>
            <button type="button" className="ghost" onClick={reset}>Reset</button>
          </div>
        </div>
      </div>

      <div className="demo-log" ref={logRef} aria-live="polite">
        {log.map(([kind, text], i) => <p key={i} className={kind}>{text}</p>)}
      </div>
    </div>
  )
}
