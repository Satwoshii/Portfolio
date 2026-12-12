import { useEffect, useRef } from 'react'
import { ArchitectureCover, Cover } from './Covers.jsx'
import SyswatchDemo from './SyswatchDemo.jsx'
import ErrorDemo from './ErrorDemo.jsx'

const DEMOS = {
  syswatch: {
    Component: SyswatchDemo,
    heading: 'Try it: the monitoring side',
    intro: 'A simulation with made-up data, since the real system runs on the lab’s own server. Turn on the PC and break a part. Then play the teacher and ITSO: forward the report, accept it from the queue, mark it repaired and approve it. Take the server offline to see reports wait in SQLite and sync later.',
  },
  errors: {
    Component: ErrorDemo,
    heading: 'Try it: the error side',
    intro: 'The mobile app’s sign-in and report flow, with the real validation messages, limits and server replies. Try to break it: bad input is caught in the app, the API answers with a clear message, and a server that is down, slow or returning broken output never crashes the app.',
  },
}

// Detail pop-up for a project. Uses the native <dialog>, which handles
// Esc to close, keeps keyboard focus inside, and returns focus to the card.
export default function ProjectModal({ project, onClose }) {
  const ref = useRef(null)
  const barRef = useRef(null)

  // Fill the line at the bottom as the visitor scrolls through the details
  function onScroll(e) {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    const progress = max > 0 ? el.scrollTop / max : 1
    if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`
  }

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (project && !dialog.open) {
      dialog.showModal()
      const panel = dialog.querySelector('.pm-panel')
      if (panel) {
        panel.scrollTop = 0
        onScroll({ currentTarget: panel })
      }
    }
    if (!project && dialog.open) dialog.close()
  }, [project])

  // Click on the dark backdrop (outside the panel) closes it
  function onClick(e) {
    if (e.target === ref.current) onClose()
  }

  const d = project?.details ?? {}

  return (
    <dialog
      ref={ref}
      className="project-modal"
      onClose={onClose}
      onClick={onClick}
      aria-labelledby="project-modal-title"
    >
      {project && (
        <div className="pm-panel" onScroll={onScroll}>
          <div className="pm-cover">
            {project.isFeatured ? <ArchitectureCover /> : <Cover project={project} />}
          </div>

          <div className="pm-body">
            <div className="pm-head">
              {(project.role || d.year) && (
                <span className="role">{[project.role, d.year].filter(Boolean).join(' · ')}</span>
              )}
              <h3 id="project-modal-title">{project.title}</h3>
              <p className="pm-summary">{project.summary}</p>
              {(d.tags ?? project.tags)?.length > 0 && (
                <ul className="tags">{(d.tags ?? project.tags).map((t) => <li key={t}>{t}</li>)}</ul>
              )}
            </div>

            {d.stats?.length > 0 && (
              <ul className="pm-stats">
                {d.stats.map(([value, label]) => (
                  <li key={label}><strong>{value}</strong><span>{label}</span></li>
                ))}
              </ul>
            )}

            {(Array.isArray(d.demo) ? d.demo : d.demo ? [d.demo] : []).filter((k) => DEMOS[k]).map((k) => {
              const { Component, heading, intro } = DEMOS[k]
              return (
                <section className="pm-section" key={k}>
                  <h4>{heading}</h4>
                  <p>{intro}</p>
                  <Component />
                </section>
              )
            })}

            {d.sections?.map((s) => (
              <section className="pm-section" key={s.heading}>
                <h4>{s.heading}</h4>
                {s.text && <p>{s.text}</p>}
                {s.points && <ul className="pm-points">{s.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>}
                {s.cards && (
                  <ul className="pm-cards">
                    {s.cards.map(([title, text]) => (
                      <li key={title}><b>{title}</b><span>{text}</span></li>
                    ))}
                  </ul>
                )}
                {s.levels && (
                  <ul className="pm-levels">
                    {s.levels.map(([level, tone, example, result]) => (
                      <li key={level}>
                        <span className={`pm-badge ${tone}`}>{level}</span>
                        <b>{example}</b>
                        <span>{result}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.steps && (
                  <ol className="pm-steps">
                    {s.steps.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                )}
                {s.compare && (
                  <ul className="pm-compare">
                    {s.compare.map(([before, after]) => (
                      <li key={before}><span>{before}</span><b>{after}</b></li>
                    ))}
                  </ul>
                )}
                {s.note && <p className="pm-note">{s.note}</p>}
              </section>
            ))}

            <div className="pm-actions">
              {project.link && (
                <a className="btn" href={project.link} target="_blank" rel="noreferrer">View project</a>
              )}
              <button className="btn alt" type="button" onClick={onClose}>Close</button>
            </div>
          </div>
        </div>
      )}
      {project && (
        // Outside the scrolling panel, so it stays in the corner while you scroll
        <button className="pm-close" type="button" onClick={onClose} aria-label="Close project details">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
        </button>
      )}
      {project && (
        <div className="pm-progress" aria-hidden="true"><span ref={barRef} /></div>
      )}
    </dialog>
  )
}
