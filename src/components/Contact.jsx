import { useState } from 'react'
import { contact } from '../data/portfolio.js'

const ENDPOINT = 'https://api.web3forms.com/submit'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const live = Boolean(contact.formKey)

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard blocked: the mailto link still works
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)

    // No form key yet: open the visitor's email app with a draft instead.
    if (!live) {
      const subject = encodeURIComponent(`Project inquiry from ${data.get('name')}`)
      const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')} (${data.get('email') || 'no email given'})`)
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`
      return
    }

    if (data.get('botcheck')) return // hidden spam trap
    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: contact.formKey,
          subject: `Portfolio message from ${data.get('name')}`,
          from_name: 'Portfolio contact form',
          name: data.get('name'),
          email: data.get('email'),
          message: data.get('message'),
        }),
      })
      const result = await res.json()
      if (result.success) {
        setStatus('sent')
        form.reset()
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="wrap contact" id="contact">
      <div className="contact-box reveal">
        <div className="contact-text">
          <h2>Let’s talk about your project</h2>
          <p>Tell me what you need built.</p>
          <p>
            Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <button className="copy" type="button" onClick={copyEmail}>{copied ? 'Copied!' : 'Copy'}</button>
            <span className="sr-only" role="status">{copied ? 'Email copied to clipboard' : ''}</span>
            <br />
            GitHub: <a href={contact.github} target="_blank" rel="noreferrer">{contact.github.replace('https://', '')}</a>
          </p>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          <label>Your name<input name="name" autoComplete="name" required /></label>
          <label>Your email<input name="email" type="email" autoComplete="email" required={live} /></label>
          <label>Message<textarea name="message" rows="4" required /></label>
          <input className="sr-only" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : live ? 'Send message' : 'Open email draft'}
          </button>
          <small role="status">
            {status === 'sent' && <span className="ok-msg">Thanks! Your message was sent. I’ll reply by email.</span>}
            {status === 'error' && <span className="err-msg">Something went wrong. Please try again or email me directly.</span>}
            {(status === 'idle' || status === 'sending') &&
              (live ? 'Your message goes straight to my inbox.' : 'This opens your email app. Nothing is sent until you press send there.')}
          </small>
        </form>
      </div>
    </section>
  )
}
