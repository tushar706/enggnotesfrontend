import { useState, useEffect, useRef } from 'react'
import './SearchModal.css'

export default function SearchModal({ db, onNavigate, onClose }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const handler = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const q = query.trim().toLowerCase()
  const results = q.length < 2 ? [] : (() => {
    const hits = []
    for (const branch of db) {
      for (const chapter of branch.chapters) {
        for (const topic of chapter.topics) {
          const match =
            topic.name.toLowerCase().includes(q) ||
            chapter.name.toLowerCase().includes(q) ||
            branch.name.toLowerCase().includes(q) ||
            topic.notes.some(n =>
              n.title.toLowerCase().includes(q) ||
              n.content?.replace(/<[^>]+>/g, '').toLowerCase().includes(q)
            )
          if (match) hits.push({ branch, chapter, topic })
          if (hits.length >= 25) return hits
        }
      }
    }
    return hits
  })()

  return (
    <div className="sm-overlay" onClick={onClose}>
      <div className="sm-modal" onClick={e => e.stopPropagation()}>
        <div className="sm-bar">
          <svg className="sm-icon" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            ref={inputRef}
            className="sm-input"
            placeholder="Search topics, chapters, notes…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && (
            <button className="sm-clear" onClick={() => setQuery('')}>✕</button>
          )}
          <kbd className="sm-esc" onClick={onClose}>Esc</kbd>
        </div>

        <div className="sm-results">
          {q.length < 2 ? (
            <div className="sm-hint">
              <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2" opacity="0.25">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <span>Search topics, chapters, or notes across all branches</span>
            </div>
          ) : results.length === 0 ? (
            <div className="sm-empty">
              <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2" opacity="0.25">
                <path d="M9.172 16.172a4 4 0 0 1 5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>
              </svg>
              <span>No results for "<b>{query}</b>"</span>
            </div>
          ) : (
            <>
              <div className="sm-count">{results.length} result{results.length !== 1 ? 's' : ''}</div>
              {results.map(({ branch, chapter, topic }) => (
                <button
                  key={topic.id}
                  className="sm-result"
                  onClick={() => { onNavigate(branch, chapter, topic); onClose() }}
                >
                  <span className="sm-ri" style={{ background: branch.color + '22', color: branch.color }}>
                    {branch.icon}
                  </span>
                  <div className="sm-rt">
                    <div className="sm-rtopic">{highlight(topic.name, q)}</div>
                    <div className="sm-rpath">{branch.name} · {chapter.name}</div>
                  </div>
                  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" opacity="0.4">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function highlight(text, q) {
  if (!q) return text
  const idx = text.toLowerCase().indexOf(q)
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="sm-hl">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  )
}
