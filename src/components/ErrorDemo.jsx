import { useEffect, useRef, useState } from 'react'

// Simulated Syswatch mobile app, focused on what happens when things go wrong.
// The messages, routes, limits and reply formats come from the real code: the
// Flutter app (capstone2_syswatchmobile) and the PHP server (syswatch_api/mobile_app).
// Only the data is made up: the student, the rooms, the PCs and the 6-digit code.

const API = 'mobile_app/'
const CODE = '482913'
const OTP_TTL = 600 // otp_ttl_minutes = 10
const RESEND_AFTER = 45 // otp_resend_seconds
const MAX_TRIES = 5 // otp_max_attempts
const DUPLICATE_MS = 5 * 60 * 1000 // reports/create.php: same report within 5 minutes
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@(gmail\.com|students\.nu-clark\.edu\.ph)$/

// The server's reply envelope: { ok, success, code, message, ...extra }
const ok = (body) => ({ ok: true, success: true, ...body })
const fail = (status, code, message, extra = {}) => [status, { ok: false, success: false, code, message, ...extra }]

// auth/verify_otp.php and auth/request_otp.php
const SERVER_ERRORS = {
  wrong: (left) => fail(401, 'otp_incorrect',
    left > 0 ? `Incorrect verification code. ${left} attempt(s) remaining.` : 'Incorrect verification code. Request a new code.',
    { attempts_remaining: left }),
  exceeded: () => fail(429, 'otp_attempts_exceeded', 'Too many incorrect attempts. Request a new verification code.'),
  expired: () => fail(400, 'otp_expired', 'The verification code has expired. Request a new code.'),
  none: () => fail(400, 'otp_not_found', 'No active verification code was found. Request a new code.'),
  wait: (s) => fail(429, 'otp_resend_wait', 'A verification code was already sent. Please wait before requesting another code.', { retry_after_seconds: s }),
}
// lib/bootstrap.php: any uncaught PHP exception (note: no "ok" key)
const SERVER_500 = { success: false, code: 'server_error', message: 'The Syswatch server encountered an unexpected error.' }

const maskEmail = (e) => { const [l, d] = e.split('@'); return l.slice(0, 2) + '*'.repeat(Math.max(2, l.length - 2)) + '@' + d }
const nameFrom = (e) => e.split('@')[0].replace(/[._-]+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase()) || 'Student'

const ROOMS = ['1', '2', '3', '4', '5', '6']
const PCS = Array.from({ length: 8 }, (_, i) => [`PC-${String(i + 1).padStart(2, '0')}`, i === 3 ? 'warning' : 'online'])
const CATEGORIES = {
  peripheral: 'Keyboard / Mouse / Monitor',
  hardware: 'Internal Hardware / PC',
  software: 'Software / Application',
  network: 'Network / LAN',
  other: 'Other Laboratory Problem',
}

// [key, kind, label, how to trigger]
const CHECKS = [
  ['email', 'App', 'Email not allowed', 'Use an address that isn’t Gmail or NU Clark'],
  ['format', 'App', 'Bad code format', 'Verify with fewer than 6 digits'],
  ['wrong', 'API 401', 'Wrong code', 'Enter a wrong 6-digit code'],
  ['locked', 'API 429', 'Out of attempts', `Keep guessing wrong (${MAX_TRIES} tries)`],
  ['expired', 'API 400', 'Expired code', 'Press “Let the code expire”'],
  ['nocode', 'API 400', 'No active code', 'Verify again after it expired'],
  ['wait', 'API 429', 'Asked too soon', `Change email, then resend within ${RESEND_AFTER} s`],
  ['room', 'App', 'No lab selected', 'Send a report without a lab'],
  ['short', 'App', 'Description too short', 'Write under 5 characters'],
  ['duplicate', 'API 200', 'Duplicate report', 'Submit the same report twice'],
  ['offline', 'Network', 'Server unreachable', 'Set the server to Offline'],
  ['timeout', 'Network', 'Server timed out', 'Set the server to Slow'],
  ['error', 'API 500', 'Server exception', 'Set the server to 500 error'],
  ['broken', 'Server', 'Invalid response', 'Set the server to Bad output'],
  ['labs', 'App', 'Labs won’t load', 'Go offline, then press “Report another”'],
]

const NETWORK = {
  offline: ['SocketException', 'Cannot reach the Syswatch server. Check that Apache is running and that this device is on the same network.'],
  slow: ['TimeoutException after 15 s', 'Syswatch server timed out. Check XAMPP and the API address.'],
}
const INVALID = 'The Syswatch server returned an invalid response.'
// A real bug from the project: bootstrap.php lost its opening PHP tag (fixed in v3.6.2),
// so Apache sent the source code as plain text instead of JSON.
const RAW_OUTPUT = "declare(strict_types=1);\n\nrequire_once dirname(__DIR__) . '/lib/bootstrap.php';\nrequire_once __DIR__ . '/mailer.php';\n\nfunction mobile_app_config(): array\n{ …"

export default function ErrorDemo() {
  const [screen, setScreen] = useState('email') // email | otp | report | done
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [tries, setTries] = useState(0)
  const [hasCode, setHasCode] = useState(false) // the server holds an unused code
  const [sentTo, setSentTo] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const [expired, setExpired] = useState(false)
  const [form, setForm] = useState({ room: '', pc: '', category: 'peripheral', description: '', photo: false })
  const [fieldError, setFieldError] = useState({})
  const [message, setMessage] = useState(null) // [tone, text]
  const [server, setServer] = useState('online') // online | offline | slow | error | broken
  const [busy, setBusy] = useState(false)
  const [response, setResponse] = useState(null)
  const [found, setFound] = useState([])
  const [reports, setReports] = useState([])
  const [result, setResult] = useState(null)
  const [labs, setLabs] = useState('ok') // ok | loading | error
  const [labsError, setLabsError] = useState('')
  const [now, setNow] = useState(Date.now())
  const nextNo = useRef(88)

  // Clock for the resend countdown
  useEffect(() => {
    if (resendAt <= now) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [resendAt, now])
  const resendLeft = Math.max(0, Math.ceil((resendAt - now) / 1000))

  const mark = (key) => setFound((f) => (f.includes(key) ? f : [...f, key]))

  // Caught by the app's own form validation: nothing is sent
  function blockLocally(key, field, text) {
    mark(key)
    setFieldError({ [field]: text })
    setMessage(null)
    setResponse({ local: true, text })
  }

  // Fake request. handler() returns [status, body, foundKey?, after?]
  function call(path, request, handler, { method = 'POST', quiet = false, onFail } = {}) {
    setBusy(true); setMessage(null); setFieldError({})
    const delay = server === 'slow' ? 1800 : 500
    setTimeout(() => {
      setBusy(false)
      const failWith = (text) => (onFail ? onFail(text) : setMessage(['bad', text]))
      if (server === 'offline' || server === 'slow') {
        const [exception, text] = NETWORK[server]
        mark(server === 'offline' ? 'offline' : 'timeout')
        setResponse({ method, path, request, exception })
        return failWith(text)
      }
      if (server === 'error') {
        mark('error')
        setResponse({ method, path, request, status: 500, body: SERVER_500 })
        return failWith(SERVER_500.message)
      }
      if (server === 'broken') {
        mark('broken')
        setResponse({ method, path, request, status: 200, raw: RAW_OUTPUT })
        return failWith(INVALID)
      }
      const [status, body, key, after] = handler()
      if (!(quiet && body.ok)) setResponse({ method, path, request, status, body })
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
    call(`${API}auth/request_otp.php`, { email: value }, () => {
      const wait = Math.ceil((resendAt - Date.now()) / 1000)
      if (sentTo === value && wait > 0) {
        return [...SERVER_ERRORS.wait(wait), 'wait', () => { setResendAt(Date.now() + wait * 1000); setNow(Date.now()) }]
      }
      return [201, ok({ email: value, masked_email: maskEmail(value), expires_in_seconds: OTP_TTL, resend_after_seconds: RESEND_AFTER, delivery_mode: 'smtp', message: 'Verification code sent.' }), null, () => {
        setScreen('otp'); setCode(''); setTries(0); setExpired(false); setHasCode(true); setSentTo(value)
        setResendAt(Date.now() + RESEND_AFTER * 1000); setNow(Date.now())
        setMessage(['ok', `Code sent to ${value}`])
      }]
    })
  }

  function verify(e) {
    e.preventDefault()
    if (!code) return blockLocally('format', 'code', 'Enter the code from your email.')
    if (!/^\d{6}$/.test(code)) return blockLocally('format', 'code', 'The code is 6 digits.')
    const value = email.trim().toLowerCase()
    // Same order of checks as auth/verify_otp.php. The app clears the field after any error.
    call(`${API}auth/verify_otp.php`, { email: value, code }, () => {
      if (!hasCode) return [...SERVER_ERRORS.none(), 'nocode', () => setCode('')]
      if (expired) return [...SERVER_ERRORS.expired(), 'expired', () => { setHasCode(false); setCode('') }]
      if (tries >= MAX_TRIES) return [...SERVER_ERRORS.exceeded(), 'locked', () => setCode('')]
      if (code !== CODE) {
        const t = tries + 1
        setTries(t)
        return [...SERVER_ERRORS.wrong(MAX_TRIES - t), 'wrong', () => setCode('')]
      }
      return [200, ok({
        api_token: 'b7f3c1…(64 chars)',
        expires_at: new Date(Date.now() + 12 * 3600 * 1000).toISOString().replace(/\.\d+Z$/, 'Z'),
        user: { id: 212, uid: '9d4e2b7a-…', student_id: null, display_name: nameFrom(value), email: value, auth_method: 'email_otp' },
        message: 'Student email verified.',
      }), null, () => { setHasCode(false); openReport() }]
    })
  }

  // The app loads the lab list when the Report screen opens
  function openReport() {
    setScreen('report'); setLabs('loading'); setLabsError('')
    call(`${API}labs/list.php`, {}, () => [200, ok({ rooms: ROOMS.map((r) => ({ id: Number(r), name: r, pc_count: 36 })) }), null, () => setLabs('ok')], {
      method: 'GET',
      quiet: true,
      onFail: (text) => { mark('labs'); setLabsError(text); setLabs('error') },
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
    const pc = form.pc || 'GENERAL'
    const request = { room_id: Number(form.room), ...(form.pc && { workstation_id: Number(form.room) * 100 + Number(form.pc.slice(3)) }), category: form.category, description: form.description.trim(), ...(form.photo && { evidence: 'IMG_2041.jpg (compressed to 1800px)' }) }
    call(`${API}reports/create.php`, request, () => {
      const dup = reports.find((r) => r.room === form.room && r.pc === pc && r.category === form.category && Date.now() - r.at < DUPLICATE_MS)
      if (dup) {
        return [200, ok({ duplicate: true, report_id: dup.no, report_code: dup.code, queue_position: dup.queue, message: 'The same report was already submitted within the last 5 minutes.' }), 'duplicate',
          () => { setResult({ duplicate: true, code: dup.code }); setScreen('done') }]
      }
      const no = nextNo.current++
      const codeNo = `RPT-${String(no).padStart(6, '0')}`
      const queue = reports.length + 1
      return [201, ok({ duplicate: false, report_id: no, report_uuid: '7c1e9b52-…', report_code: codeNo, queue_position: queue, message: 'Report sent to ITSO and added to the Syswatch FIFO queue.' }), null, () => {
        setReports((r) => [...r, { no, code: codeNo, room: form.room, pc, category: form.category, queue, at: Date.now() }])
        setResult({ duplicate: false, code: codeNo }); setScreen('done')
      }]
    })
  }

  function reset() {
    setScreen('email'); setEmail(''); setCode(''); setTries(0); setHasCode(false); setSentTo(''); setResendAt(0); setExpired(false)
    setForm({ room: '', pc: '', category: 'peripheral', description: '', photo: false }); setFieldError({}); setMessage(null)
    setServer('online'); setResponse(null); setFound([]); setReports([]); setResult(null); setLabs('ok'); setLabsError(''); nextNo.current = 88
  }

  const set = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v, ...(k === 'room' && { pc: '' }) })); setFieldError({}) }
  const tone = !response ? '' : response.local ? 'warn' : response.exception || response.raw || response.status >= 500 ? 'bad' : response.body?.ok ? 'ok' : 'warn'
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
            <div className="err-toast" role="status"><b>Email · Syswatch Mobile Reporter</b>Your code is <code>{CODE}</code></div>
          )}

          <div className="err-body">
            {screen === 'email' && (
              <form onSubmit={sendCode} noValidate>
                <label>Email address
                  <input type="email" value={email} placeholder="name@students.nu-clark.edu.ph"
                    onChange={(e) => { setEmail(e.target.value); setFieldError({}) }} aria-invalid={!!fieldError.email} />
                </label>
                {fieldError.email && <small className="err-field">{fieldError.email}</small>}
                <button className="demo-btn" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
              </form>
            )}

            {screen === 'otp' && (
              <form onSubmit={verify} noValidate>
                <label>Verification code
                  <input inputMode="numeric" maxLength={6} value={code} placeholder="••••••" className="err-code"
                    onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setFieldError({}) }} aria-invalid={!!fieldError.code} />
                </label>
                {fieldError.code && <small className="err-field">{fieldError.code}</small>}
                <button className="demo-btn" disabled={busy}>{busy ? 'Verifying…' : 'Verify and sign in'}</button>
                <div className="err-links">
                  <button type="button" onClick={() => { setScreen('email'); setMessage(null); setFieldError({}) }}>Change email</button>
                  <button type="button" onClick={() => sendCode()} disabled={busy || resendLeft > 0}>
                    {resendLeft > 0 ? `Resend in ${resendLeft}s` : 'Resend code'}
                  </button>
                  <button type="button" onClick={() => { setExpired(true); setMessage(['warn', '10 minutes later…']) }} disabled={expired}>
                    {expired ? 'Code expired' : 'Let the code expire'}
                  </button>
                </div>
              </form>
            )}

            {screen === 'report' && labs === 'loading' && (
              <div className="demo-center"><p>Loading laboratories…</p></div>
            )}

            {screen === 'report' && labs === 'error' && (
              <div className="demo-center">
                <p className="demo-msg bad"><b>Connection Error</b>{labsError}</p>
                <button className="demo-btn" type="button" onClick={openReport}>Try Again</button>
              </div>
            )}

            {screen === 'report' && labs === 'ok' && (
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
                  <textarea rows={2} maxLength={1000} value={form.description} onChange={set('description')} placeholder="What happened?"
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
                <button className="demo-btn" type="button" onClick={() => { setForm((f) => ({ ...f, description: '', photo: false })); setMessage(null); openReport() }}>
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
              <span>{response?.path ? `${response.method || 'POST'} ${response.path}` : 'Server response'}</span>
              {badge && <b className={`err-status ${tone}`}>{badge}</b>}
            </div>
            <pre>
              {!response && <span className="err-dim">Use the phone to see what reaches the server.</span>}
              {response?.local && <><span className="err-dim">// Caught by the app’s form validation.{'\n'}// Nothing was sent to the server.{'\n\n'}</span>{response.text}</>}
              {response?.exception && <><span className="err-dim">// {response.exception}{'\n'}// The app shows a message instead of crashing.</span></>}
              {response?.raw && <><span className="err-dim">// bootstrap.php lost its opening PHP tag (a real bug, fixed{'\n'}// in v3.6.2), so the server sent source code, not JSON.{'\n\n'}</span>{response.raw}</>}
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
            {[['online', 'Online'], ['offline', 'Offline'], ['slow', 'Slow'], ['error', '500 error'], ['broken', 'Bad output']].map(([k, l]) => (
              <button type="button" key={k} aria-pressed={server === k} className={`mode ${k}`} onClick={() => setServer(k)}>{l}</button>
            ))}
            <button type="button" className="ghost" onClick={reset}>Reset</button>
          </div>
        </div>
      </div>
    </div>
  )
}
