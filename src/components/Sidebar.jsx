import { useState } from 'react'
import './Sidebar.css'

export default function Sidebar({ branch, activeTopic, onTopicSelect, isOpen, onClose, completedTopics }) {
  const [expanded, setExpanded] = useState(() => {
    const s = {}
    branch?.chapters.forEach(ch => { s[ch.id] = true })
    return s
  })

  const total = branch?.chapters.reduce((a, ch) => a + ch.topics.length, 0) || 0
  const done  = completedTopics?.size || 0
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <>
      {isOpen && <div className="sb-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>

        <div className="sb-branch-header">
          <div className="sb-branch-title">{branch?.icon} {branch?.name}</div>
          <div className="sb-pct-row">
            <span className="sb-pct-label">{pct}% complete</span>
            <span className="sb-pct-sub">{done}/{total} topics</span>
          </div>
          <div className="sb-track">
            <div className="sb-fill" style={{ width: `${pct}%`, background: branch?.color }} />
          </div>
        </div>

        <nav className="sb-nav">
          {branch?.chapters.map(ch => (
            <div key={ch.id} className="sb-ch-group">
              <button
                className={`sb-ch-btn ${expanded[ch.id] ? 'open' : ''}`}
                onClick={() => setExpanded(p => ({ ...p, [ch.id]: !p[ch.id] }))}
              >
                <svg className="sb-arrow" width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="sb-ch-name">{ch.name}</span>
                <span className="sb-count">{ch.topics.length}</span>
              </button>

              {expanded[ch.id] && (
                <ul className="sb-tp-list">
                  {ch.topics.map(tp => {
                    const active = activeTopic === tp.id
                    const done   = completedTopics?.has(tp.id)
                    return (
                      <li key={tp.id}>
                        <button
                          className={`sb-tp-btn ${active ? 'active' : ''} ${done ? 'done' : ''}`}
                          style={active ? { '--ac': branch?.color, borderLeftColor: branch?.color, color: branch?.color, background: 'var(--bg-active)' } : {}}
                          onClick={() => { onTopicSelect(ch.id, tp.id); onClose() }}
                        >
                          <span className="sb-icon">
                            {done
                              ? <svg width="13" height="13" viewBox="0 0 13 13"><circle cx="6.5" cy="6.5" r="6" fill={branch?.color}/><path d="M3.5 6.5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                              : <span className="sb-dot" style={active ? { background: branch?.color } : {}} />
                            }
                          </span>
                          <span className="sb-tp-name">{tp.name}</span>
                          <span className="sb-note-badge">{tp.notes.length}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          ))}
        </nav>
      </aside>
    </>
  )
}
