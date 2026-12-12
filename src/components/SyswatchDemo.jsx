import { useEffect, useRef, useState } from 'react'

// A simulated Syswatch: no server, all fake data. It follows the real flow:
// hardware check -> fault detection -> sync/record.php (or SQLite when offline)
// -> teacher forwards -> ITSO accepts from the FIFO queue -> ITSO marks it repaired
// -> the teacher approves or reopens. Routes, messages and rules come from the code.

const PARTS = [
  ['cpu', 'CPU'], ['ram', 'RAM'], ['disk', 'Disk'], ['keyboard', 'Keyboard'],
  ['mouse', 'Mouse'], ['monitor', 'Monitor'], ['ethernet', 'Ethernet'],
]
const LABEL = Object.fromEntries(PARTS)
// pc_monitor_service.dart: only CPU, RAM and disk/storage are critical. Everything else is minor.
const SEVERITY = { keyboard: 'minor', mouse: 'minor', monitor: 'minor', ethernet: 'minor', cpu: 'critical', ram: 'critical', disk: 'critical' }
const BREAKABLE = ['keyboard', 'mouse', 'ethernet', 'ram', 'disk']
// fault_reports.workflow_status. Reports found by the PC start as "reported" until a teacher forwards them.
const ACTIVE = (r) => r.status !== 'Resolved'
const WAITING = (r) => r.status === 'Sent to ITSO'
const PC = 'LAB3-17'
const ALL_OK = Object.fromEntries(PARTS.map(([k]) => [k, true]))
const GRID = Array.from({ length: 36 }, (_, i) => (i === 16 ? 'me' : i === 5 ? 'warn' : i === 27 ? 'bad' : 'ok'))
const isSerious = (part) => SEVERITY[part] !== 'minor'
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const syncLine = (ev) => `POST sync/record.php  fault_report: ${LABEL[ev.part]} ${ev.type === 'fault' ? `(${SEVERITY[ev.part]})` : 'recovered'}  → success`
// minor_peripheral_warning_screen.dart: the tips shown for each device (Ethernet has none)
const TIPS = {
  mouse: 'Reconnect the mouse or try another USB port.',
  keyboard: 'Reconnect the keyboard or try another USB port.',
  monitor: 'Check the monitor power and display cables.',
}
const queueNo = (rs, r) => rs.filter((x) => WAITING(x) && x.qAt <= r.qAt).length

export default function SyswatchDemo() {
  const [parts, setParts] = useState(ALL_OK)
  const [phase, setPhase] = useState('off') // off | checking | running | broken
  const [step, setStep] = useState(-1)
  const [server, setServer] = useState(true)
  const [queue, setQueue] = useState([])
  const [reports, setReports] = useState([])
  const [log, setLog] = useState([['info', 'Syswatch demo ready. Turn on the PC to start.']])
  const nextId = useRef(101)
  const stamp = useRef(0)
  const logRef = useRef(null)

  const online = server && parts.ethernet
  const live = useRef({})
  live.current = { parts, online }
  const queueRef = useRef([])
  queueRef.current = queue

  const write = (kind, text) => setLog((l) => [...l.slice(-30), [kind, `${clock()}  ${text}`]])

  // Apply fault / recovery records to the server's reports
  function deliver(events) {
    setReports((rs) => {
      let next = [...rs]
      for (const ev of events) {
        const open = next.find((r) => r.part === ev.part && ACTIVE(r))
        if (ev.type === 'fault' && !open) {
          next = [{ id: nextId.current++, part: ev.part, severity: SEVERITY[ev.part], status: 'Reported', qAt: 0 }, ...next]
        } else if (ev.type === 'recovery' && open) {
          next = next.map((r) => (r === open ? { ...r, status: 'Resolved', auto: true } : r))
        }
      }
      return next
    })
  }

  function emit(ev) {
    if (live.current.online && queueRef.current.length === 0) {
      deliver([ev])
      write('ok', syncLine(ev))
    } else {
      setQueue((q) => [...q, ev])
      write('warn', `Server unreachable. ${ev.type === 'fault' ? 'Fault' : 'Recovery'} for ${LABEL[ev.part]} saved to local SQLite.`)
    }
  }

  // The desktop app syncs every 20 s (sped up to 4 s here), oldest record first
  useEffect(() => {
    if (!online || queue.length === 0) return
    const t = setTimeout(() => {
      const pending = queueRef.current
      write('info', `Sync cycle: sending ${pending.length} saved record${pending.length > 1 ? 's' : ''}, oldest first.`)
      deliver(pending)
      pending.forEach((ev) => write('ok', syncLine(ev)))
      setQueue([])
    }, 4000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, queue.length])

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

  const patch = (id, change) => setReports((rs) => rs.map((x) => (x.id === id ? { ...x, ...change } : x)))

  // Teacher app: teacher/forward_report.php
  function forward(r) {
    patch(r.id, { status: 'Sent to ITSO', qAt: ++stamp.current })
    write('ok', `POST teacher/forward_report.php  report #${r.id}  → sent_to_itso: “Report sent to ITSO and added to the FIFO queue.”`)
  }

  // Staff app: staff/accept_report.php (first come, first served)
  function accept(r) {
    if (queueNo(reports, r) > 1) {
      return write('bad', `POST staff/accept_report.php  report #${r.id}  → 409 queue_order_violation: “First Come, First Served is enabled. Queue #1 must be accepted before this report.”`)
    }
    patch(r.id, { status: 'In repair' })
    write('ok', `POST staff/accept_report.php  report #${r.id}  → in_repair: “Queue #1 accepted. Repair is now in progress.”`)
  }

  // Staff app: staff/mark_repaired.php. It goes to the teacher, not straight to resolved.
  function markRepaired(r) {
    patch(r.id, { status: 'Awaiting teacher approval' })
    write('ok', `POST staff/mark_repaired.php  report #${r.id}  → awaiting_teacher_approval: “Repair submitted for Teacher approval.”`)
  }

  // Teacher app: teacher/verify_repair.php, decision approve | reopen
  function verifyRepair(r, approve) {
    if (approve) {
      patch(r.id, { status: 'Resolved' })
      write('ok', `POST teacher/verify_repair.php  decision: approve  → resolved: “Repair approved and report resolved.”`)
      if (!parts[r.part]) {
        setParts((p) => ({ ...p, [r.part]: true }))
        write('info', `${PC}: the ${/^[A-Z]+$/.test(LABEL[r.part]) ? LABEL[r.part] : LABEL[r.part].toLowerCase()} works again.`)
      }
    } else {
      patch(r.id, { status: 'Sent to ITSO', qAt: ++stamp.current, reopened: true })
      write('warn', `POST teacher/verify_repair.php  decision: reopen  → reopened: “PC is still damaged. The report was returned to the end of the ITSO FIFO queue.”`)
    }
  }

  function reset() {
    setParts(ALL_OK); setPhase('off'); setStep(-1); setServer(true); setQueue([]); setReports([])
    nextId.current = 101; stamp.current = 0
    setLog([['info', 'Demo reset. Turn on the PC to start.']])
  }

  // What ITSO sees comes only from synced reports, not from the PC itself.
  // staff app: Minor = 1 to 3 active problems and none major. Major = more than 3, or any critical one.
  const active = reports.filter(ACTIVE)
  const major = active.length > 3 || active.some((r) => r.severity !== 'minor')
  const adminState = major ? 'bad' : active.length ? 'warn' : phase === 'off' ? 'idle' : 'ok'
  const counts = { online: 35, offline: 0, minor: 1, major: 1 } // the other 35 PCs in Lab 3
  if (adminState === 'idle') counts.offline++
  else counts.online++
  if (adminState === 'warn') counts.minor++
  if (adminState === 'bad') counts.major++
  const minorNow = PARTS.filter(([k]) => !parts[k] && !isSerious(k)).map(([, l]) => l)
  const minorMessage = 'You may continue to student authentication. SysWatch will keep checking the device.'
  const minorTips = [...new Set(PARTS.filter(([k]) => !parts[k] && TIPS[k]).map(([k]) => TIPS[k]))]
  const canRestart = phase === 'broken' && !PARTS.some(([k]) => !parts[k] && isSerious(k))

  const actions = (r) => {
    if (r.status === 'Reported') return [['Teacher: forward →', () => forward(r)]]
    if (r.status === 'Sent to ITSO') return [[`ITSO: accept #${queueNo(reports, r)} →`, () => accept(r)]]
    if (r.status === 'In repair') return [['ITSO: mark repaired →', () => markRepaired(r)]]
    if (r.status === 'Awaiting teacher approval') return [['Teacher: approve', () => verifyRepair(r, true)], ['Reopen', () => verifyRepair(r, false)]]
    return []
  }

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
                  <p className="demo-msg warn">
                    <b>Minor peripheral warning</b>
                    {minorNow.join(', ')} not detected. {minorMessage}
                    {minorTips.map((t) => <span key={t} className="demo-tip">{t}</span>)}
                    <span className="demo-tip">Automatic recovery check runs every 10 seconds</span>
                  </p>
                ) : (
                  <p className="demo-msg ok"><b>Access granted</b>Syswatch is minimized and monitoring in the background.</p>
                )}
              </div>
            )}
            {phase === 'broken' && (
              <div className="demo-center">
                <p className="demo-msg bad"><b>PC BROKEN</b>A critical workstation problem was detected. Please stop using this workstation, use another PC, and contact ITSO for assistance.</p>
                {canRestart && <button type="button" className="demo-btn" onClick={powerOn}>Restart PC</button>}
              </div>
            )}
          </div>
        </div>

        {/* ---------- staff / teacher side ---------- */}
        <div className="demo-pane">
          <div className="demo-bar"><span>Staff and teacher apps</span><b>Lab 3</b></div>
          <div className="demo-admin">
            <ul className="demo-counts">
              <li className="ok"><strong>{counts.online}</strong>Online</li>
              <li><strong>{counts.offline}</strong>Offline</li>
              <li className="warn"><strong>{counts.minor}</strong>Minor</li>
              <li className="bad"><strong>{counts.major}</strong>Major</li>
            </ul>
            <ul className="demo-pcs" aria-label={`Lab 3 workstations. ${PC} is ${adminState === 'idle' ? 'offline' : adminState === 'ok' ? 'healthy' : adminState === 'warn' ? 'showing a minor problem' : 'showing a major problem'}.`}>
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
                    <span className="demo-status">
                      {r.status}{r.status === 'Sent to ITSO' ? ` · queue #${queueNo(reports, r)}${r.reopened ? ' (reopened)' : ''}` : ''}{r.auto ? ' (recovered)' : ''}
                    </span>
                    <span className="demo-acts">
                      {actions(r).map(([label, run]) => <button type="button" key={label} onClick={run}>{label}</button>)}
                    </span>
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
