import { contact } from '../data/portfolio.js'

export default function Contact() {
  // No backend needed: the form opens the visitor's email app with a draft.
  function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent(`Project inquiry from ${data.get('name')}`)
    const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')}`)
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`
  }

  return (
    <section className="wrap contact" id="contact">
      <div className="contact-box reveal">
        <div className="contact-text">
          <h2>Let’s talk about your project</h2>
          <p>Tell me what you need built.</p>
          <p>
            Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <br />
            GitHub: <a href={contact.github} target="_blank" rel="noreferrer">{contact.github.replace('https://', '')}</a>
          </p>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          <label>Your name<input name="name" autoComplete="name" required /></label>
          <label>Message<textarea name="message" rows="4" required /></label>
          <button type="submit">Open email draft</button>
          <small>This opens your email app. Nothing is sent until you press send there.</small>
        </form>
      </div>
    </section>
  )
}
