import { useEffect, useRef, useState } from 'react'

// Simulated Syswatch mobile app, focused on what happens when things go wrong.
// Messages, routes, limits and the { ok, message, code } envelope come from the
// real app (capstone2_syswatchmobile). The server's wrong/expired/too-many-tries
// replies are examples: the PHP source wasn't available. Edit SERVER_ERRORS to match it.

const API = 'mobile_app/'
const CODE = '482913'
const RESEND_AFTER = 45 // resend_after_seconds from auth/request_otp.php
const MAX_TRIES = 3 // example
const LOCK_SECONDS = 30 // example
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@(gmail\.com|students\.nu-clark\.edu\.ph)$/

const SERVER_ERRORS = {
  wrong: (left) => [401, { ok: false, code: 'invalid_otp', message: `Incorrect code. ${left} ${left === 1 ? 'attempt' : 'attempts'} left.` }],
  locked: (s) => [429, { ok: false, code: 'too_many_attempts', message: `Too many attempts. Try again in ${s} seconds.`, retry_after_seconds: s }],
  expired: () => [410, { ok: false, code: 'otp_expired', message: 'This code has expired. Request a new one.' }],
}

const ROOMS = ['1', '2', '3', '4', '5', '6']
const PCS = Array.from({ length: 8 }, (_, i) => [`PC-${String(i + 1).padStart(2, '0')}`, i === 3 ? 'warning' : 'online'])
const CATEGORIES = {
  peripheral: 'Keyboard / Mouse / Monitor',
  hardware: 'Internal Hardware / PC',
  software: 'Software / Application',
  network: 'Network / LAN',
  other: 'Other Laboratory Problem',
}
const SEED = [{ code: 'RPT-0088', room: '3', pc: 'PC-06', category: 'peripheral' }]

// [key, kind, label, how to trigger]
const CHECKS = [
  ['email', 'App', 'Email not allowed', 'Use an address that isn’t Gmail or NU Clark'],
  ['format', 'App', 'Code isn’t 6 digits', 'Verify with a short code'],
  ['wrong', 'API 401', 'Wrong code', 'Enter 6 wrong digits'],
  ['locked', 'API 429', 'Too many tries', `Get it wrong ${MAX_TRIES} times`],
  ['expired', 'API 410', 'Expired code', 'Press “Let the code expire”'],
  ['room', 'App', 'No lab selected', 'Send a report without a lab'],
  ['short', 'App', 'Description too short', 'Write under 5 characters'],
  ['duplicate', 'API 200', 'Duplicate report', 'Report a peripheral issue on Lab 3, PC-06'],
  ['offline', 'Network', 'Server unreachable', 'Set the server to Offline'],
  ['timeout', 'Network', 'Server timed out', 'Set the server to Slow'],
  ['broken', 'Server', 'Invalid response', 'Set the server to PHP error'],
]

const NETWORK = {
  offline: ['SocketException', 'Cannot reach the Syswatch server. Check that Apache is running and that this device is on the same network.'],
  timeout: ['TimeoutException after 15 s', 'Syswatch server timed out. Check XAMPP and the API address.'],
}

export default function ErrorDemo() {
  const [screen, setScreen] = useState('email') // email | otp | report | done
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [tries, setTries] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [resendAt, setResendAt] = useState(0)
  const [expired, setExpired] = useState(false)
  const [form, setForm] = useState({ room: '', pc: '', category: 'peripheral', description: '', photo: false })
  const [fieldError, setFieldError] = useState({})
  const [message, setMessage] = useState(null) // [tone, text]
  const [server, setServer] = useState('online') // online | offline | slow | broken
  const [busy, setBusy] = useState(false)
  const [response, setResponse] = useState(null)
  const [found, setFound] = useState([])
  const [reports, setReports] = useState(SEED)
  const [result, setResult] = useState(null)
  const [now, setNow] = useState(Date.now())
  const nextNo = useRef(104)

  // Clock for the resend and lockout countdowns
  useEffect(() => {
    if (Math.max(resendAt, lockedUntil) <= now) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [resendAt, lockedUntil, now])
  const resendLeft = Math.max(0, Math.ceil((resendAt - now) / 1000))
  const lockLeft = Math.max(0, Math.ceil((lockedUntil - now) / 1000))

  const mark = (key) => setFound((f) => (f.includes(key) ? f : [...f, key]))

  // Caught by the app's own form validation: nothing is sent
  function blockLocally(key, field, text) {
    mark(key)
    setFieldError({ [field]: text })
    setMessage(null)
    setResponse({ local: true, text })
  }

  // Fake request. handler() returns [status, body, foundKey?, after?]
  function call(path, request, handler) {
    setBusy(true); setMessage(null); setFieldError({})
    const delay = server === 'slow' ? 1800 : 500
    setTimeout(() => {
      setBusy(false)
      if (server === 'offline' || server === 'slow') {
        const [exception, text] = NETWORK[server === 'offline' ? 'offline' : 'timeout']
        mark(server === 'offline' ? 'offline' : 'timeout')
        setResponse({ path, request, exception })
        return setMessage(['bad', text])
      }
      if (server === 'broken') {
        mark('broken')
        setResponse({ path, request, status: 500, raw: '<br />\n<b>Warning</b>: Undefined array key "email" in <b>C:\\xampp\\htdocs\\syswatch_api\\' + path.replaceAll('/', '\\') + '</b> on line <b>14</b><br />\n{"ok":true…' })
        return setMessage(['bad', 'The Syswatch server returned an invalid response.'])
      }
      const [status, body, key, after] = handler()
      setResponse({ path, request, status, body })
      if (key) mark(key)
      if (body.ok === false) setMessage(['bad', body.message])
      after?.()
    }, delay)
  }

  function sendCode(e) {
    e?.preventDefault()
    const value = email.trim().toLowerCase()
    if (!value) return blockLocally('email', 'email', 'Enter your email address.')
    if (!EMAIL_RE.test(value)) return blockLocally('email', 'email', 'Use your NU Clark student email or a Gmail address.')
    call(`${API}auth/request_otp.php`, { email: value }, () => [200,
      { ok: true, email: value, expires_in_seconds: 600, resend_after_seconds: RESEND_AFTER, debug_otp: CODE }, null, () => {
        setScreen('otp'); setCode(''); setTries(0); setExpired(false); setLockedUntil(0)
        setResendAt(Date.now() + RESEND_AFTER * 1000); setNow(Date.now())
        setMessage(['ok', `Code sent to ${value}`])
      }])
  }

  function verify(e) {
    e.preventDefault()
    if (!code) return blockLocally('format', 'code', 'Enter the code from your email.')
    if (!/^\d{6}$/.test(code)) return blockLocally('format', 'code', 'The code is 6 digits.')
    call(`${API}auth/verify_otp.php`, { email: email.trim().toLowerCase(), code }, () => {
      if (Date.now() < lockedUntil) return [...SERVER_ERRORS.locked(lockLeft), 'locked']
      if (expired) return [...SERVER_ERRORS.expired(), 'expired']
      if (code !== CODE) {
        const t = tries + 1
        setTries(t); setCode('')
        if (t >= MAX_TRIES) {
          setLockedUntil(Date.now() + LOCK_SECONDS * 1000); setNow(Date.now())
          return [...SERVER_ERRORS.locked(LOCK_SECONDS), 'locked']
        }
        return [...SERVER_ERRORS.wrong(MAX_TRIES - t), 'wrong']
      }
      return [200, { ok: true, api_token: 'b7f3c1…(64 chars)', user: { id: 212, display_name: 'Juan Dela Cruz', email: email.trim().toLowerCase(), auth_method: 'email_otp' } },
        null, () => setScreen('report')]
    })
  }

  function submit(e) {
    e.preventDefault()
    if (form.description.trim().length < 5 && !form.room) {
      mark('room'); mark('short')
      setFieldError({ room: 'Please select a laboratory.', description: 'Please describe the issue in at least 5 characters.' })
      return setResponse({ local: true, text: 'Please select a laboratory.\nPlease describe the issue in at least 5 characters.' })
    }
    if (!form.room) return blockLocally('room', 'room', 'Please select a laboratory.')
    if (form.description.trim().length < 5) return blockLocally('short', 'description', 'Please describe the issue in at least 5 characters.')
    const request = { room_id: form.room, ...(form.pc && { workstation_id: form.pc }), category: form.category, description: form.description.trim(), ...(form.photo && { evidence: 'IMG_2041.jpg (compressed to 1800px)' }) }
    call(`${API}reports/create.php`, request, () => {
      const dup = reports.find((r) => r.room === form.room && r.pc === form.pc && r.category === form.category)
      if (dup) {
        return [200, { ok: true, report_id: 88, report_code: dup.code, duplicate: true }, 'duplicate',
          () => { setResult({ duplicate: true, code: dup.code }); setScreen('done') }]
      }
      const no = nextNo.current++
      const codeNo = `RPT-${String(no).padStart(4, '0')}`
      return [201, { ok: true, report_id: no, report_code: codeNo, duplicate: false }, null, () => {
        setReports((r) => [...r, { code: codeNo, room: form.room, pc: form.pc, category: form.category }])
        setResult({ duplicate: false, code: codeNo }); setScreen('done')
      }]
    })
  }

  function reset() {
    setScreen('email'); setEmail(''); setCode(''); setTries(0); setLockedUntil(0); setResendAt(0); setExpired(false)
    setForm({ room: '', pc: '', category: 'peripheral', description: '', photo: false }); setFieldError({}); setMessage(null)
    setServer('online'); setResponse(null); setFound([]); setReports(SEED); setResult(null); nextNo.current = 104
  }

  const set = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v, ...(k === 'room' && { pc: '' }) })); setFieldError({}) }
  const tone = !response ? '' : response.local ? 'warn' : response.exception || response.status >= 500 ? 'bad' : response.body?.ok ? 'ok' : 'warn'
  const badge = !response ? null : response.local ? 'No request' : response.exception ? 'No reply' : response.status

  return (
    <div className="demo">
      <div className="err-grid">
        {/* ---------- phone ---------- */}
        <div className="err-phone">
          <div className="err-appbar">
            <b>SysWatch</b>
            <span>{{ email: 'Sign in', otp: 'Verify email', report: 'Report a problem', done: 'Report' }[screen]}</span>
          </div>

          {screen === 'otp' && (
            <div className="err-toast" role="status"><b>Email · SysWatch</b>Your code is <code>{CODE}</code></div>
          )}

          <div className="err-body">
            {screen === 'email' && (
              <form onSubmit={sendCode} noValidate>
                <label>Email
                  <input type="email" value={email} placeholder="name@students.nu-clark.edu.ph"
                    onChange={(e) => { setEmail(e.target.value); setFieldError({}) }} aria-invalid={!!fieldError.email} />
                </label>
                {fieldError.email && <small className="err-field">{fieldError.email}</small>}
                <button className="demo-btn" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
              </form>
            )}

            {screen === 'otp' && (
              <form onSubmit={verify} noValidate>
                <label>6-digit code
                  <input inputMode="numeric" maxLength={6} value={code} placeholder="••••••" className="err-code"
                    onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setFieldError({}) }} aria-invalid={!!fieldError.code} />
                </label>
                {fieldError.code && <small className="err-field">{fieldError.code}</small>}
                <button className="demo-btn" disabled={busy}>{busy ? 'Verifying…' : lockLeft ? `Locked · ${lockLeft}s` : 'Verify'}</button>
                <div className="err-links">
                  <button type="button" onClick={() => sendCode()} disabled={busy || resendLeft > 0}>
                    {resendLeft > 0 ? `Resend in ${resendLeft}s` : 'Resend code'}
                  </button>
                  <button type="button" onClick={() => { setExpired(true); setMessage(['warn', '10 minutes later…']) }} disabled={expired}>
                    {expired ? 'Code expired' : 'Let the code expire'}
                  </button>
                </div>
              </form>
            )}

            {screen === 'report' && (
              <form onSubmit={submit} noValidate>
                <label>Laboratory room
                  <select value={form.room} onChange={set('room')} aria-invalid={!!fieldError.room}>
                    <option value="">Select lab room</option>
                    {ROOMS.map((r) => <option key={r} value={r}>Laboratory {r}</option>)}
                  </select>
                </label>
                {fieldError.room && <small className="err-field">{fieldError.room}</small>}
                <label>Computer / workstation
                  <select value={form.pc} onChange={set('pc')} disabled={!form.room}>
                    <option value="">General laboratory issue</option>
                    {PCS.map(([pc, st]) => <option key={pc} value={pc}>{pc} • {st.toUpperCase()}</option>)}
                  </select>
                </label>
                <label>Category
                  <select value={form.category} onChange={set('category')}>
                    {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
                <label>Description
                  <textarea rows={2} value={form.description} onChange={set('description')} placeholder="What happened?"
                    aria-invalid={!!fieldError.description} />
                </label>
                {fieldError.description && <small className="err-field">{fieldError.description}</small>}
                <button type="button" className={`err-photo ${form.photo ? 'on' : ''}`} aria-pressed={form.photo}
                  onClick={() => setForm((f) => ({ ...f, photo: !f.photo }))}>
                  {form.photo ? '📷 IMG_2041.jpg attached · remove' : '📷 Add a photo (optional)'}
                </button>
                <button className="demo-btn" disabled={busy}>{busy ? 'Sending…' : 'Submit report'}</button>
              </form>
            )}

            {screen === 'done' && result && (
              <div className="demo-center">
                <p className={`demo-msg ${result.duplicate ? 'warn' : 'ok'}`}>
                  <b>{result.duplicate ? 'Report Already Exists' : 'Report Submitted'}</b>
                  <code className="err-rcode">{result.code}</code>
                  {result.duplicate
                    ? 'An unresolved report for this issue was recently submitted. SysWatch kept the existing report to prevent duplicate tickets.'
                    : 'Your report has been sent to ITSO. You can track its progress under My Reports.'}
                </p>
                <button className="demo-btn" type="button" onClick={() => { setForm((f) => ({ ...f, description: '', photo: false })); setScreen('report'); setMessage(null) }}>
                  Report another
                </button>
              </div>
            )}

            {message && <p className={`err-msg ${message[0]}`} role="alert">{message[1]}</p>}
          </div>
        </div>

        {/* ---------- API side ---------- */}
        <div className="err-side">
          <div className="err-response">
            <div className="demo-bar">
              <span>{response?.path ? `POST ${response.path}` : 'Server response'}</span>
              {badge && <b className={`err-status ${tone}`}>{badge}</b>}
            </div>
            <pre>
              {!response && <span className="err-dim">Use the phone to see what reaches the server.</span>}
              {response?.local && <><span className="err-dim">// Caught by the app’s form validation.{'\n'}// Nothing was sent to the server.{'\n\n'}</span>{response.text}</>}
              {response?.exception && <><span className="err-dim">// {response.exception}{'\n'}// The app shows a message instead of crashing.</span></>}
              {response?.raw && <><span className="err-dim">// PHP printed a warning before the JSON,{'\n'}// so it can’t be parsed.{'\n\n'}</span>{response.raw}</>}
              {response?.body && JSON.stringify(response.body, null, 2)}
            </pre>
          </div>

          <div className="err-list">
            <div className="err-list-head">
              <span className="demo-label">Failures handled</span>
              <b>{found.length} of {CHECKS.length}</b>
            </div>
            <ul>
              {CHECKS.map(([key, kind, label, hint]) => (
                <li key={key} className={found.includes(key) ? 'got' : ''}>
                  <code>{kind}</code>
                  <span><b>{label}</b>{hint}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="demo-controls">
        <div>
          <span className="demo-label">Lab server</span>
          <div className="demo-chips" role="group" aria-label="Lab server state">
            {[['online', 'Online'], ['offline', 'Offline'], ['slow', 'Slow'], ['broken', 'PHP error']].map(([k, l]) => (
              <button type="button" key={k} aria-pressed={server === k} className={`mode ${k}`} onClick={() => setServer(k)}>{l}</button>
            ))}
            <button type="button" className="ghost" onClick={reset}>Reset</button>
          </div>
        </div>
      </div>
    </div>
  )
}
