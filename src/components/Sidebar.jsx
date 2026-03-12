import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import './Sidebar.css'

export default function Sidebar({ db, branch, activeTopic, onTopicSelect, onNavigate, isOpen, onClose, completedTopics, showBookmarks, onCloseBookmarks }) {
  const { bookmarks, toggleBookmark, isBookmarked } = useApp()

  const [expanded, setExpanded] = useState(() => {
    const s = {}
    branch?.chapters.forEach(ch => { s[ch.id] = true })
    return s
  })

  const [tab, setTab] = useState(showBookmarks ? 'bookmarks' : 'topics')

  const total = branch?.chapters.reduce((a, ch) => a + ch.topics.length, 0) || 0
  const done  = completedTopics?.size || 0
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0

  const topicMap = useMemo(() => {
    const map = {}
    for (const b of (db || [])) {
      for (const ch of b.chapters) {
        for (const tp of ch.topics) {
          map[tp.id] = { branch: b, chapter: ch, topic: tp }
        }
      }
    }
    return map
  }, [db])

  const bookmarkedTopics = useMemo(() => {
    return [...bookmarks].map(id => topicMap[id]).filter(Boolean)
  }, [bookmarks, topicMap])

  const handleTopicClick = (chId, tpId) => {
    onTopicSelect(chId, tpId)
    onClose()
  }

  const handleBookmarkClick = (entry) => {
    onNavigate(entry.branch, entry.chapter, entry.topic)
    onClose()
    if (onCloseBookmarks) onCloseBookmarks()
  }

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

        <div className="sb-tabs">
          <button className={`sb-tab ${tab === 'topics' ? 'on' : ''}`} onClick={() => setTab('topics')}>
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h7"/>
            </svg>
            Topics
          </button>
          <button className={`sb-tab ${tab === 'bookmarks' ? 'on' : ''}`} onClick={() => setTab('bookmarks')}>
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
            Saved
            {bookmarks.size > 0 && <span className="sb-tab-badge">{bookmarks.size}</span>}
          </button>
        </div>

        {tab === 'topics' && (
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
                      const active    = activeTopic === tp.id
                      const completed = completedTopics?.has(tp.id)
                      const saved     = isBookmarked(tp.id)
                      return (
                        <li key={tp.id} className="sb-tp-item">
                          <button
                            className={`sb-tp-btn ${active ? 'active' : ''} ${completed ? 'done' : ''}`}
                            style={active ? { '--ac': branch?.color, borderLeftColor: branch?.color, color: branch?.color, background: 'var(--bg-active)' } : {}}
                            onClick={() => handleTopicClick(ch.id, tp.id)}
                          >
                            <span className="sb-icon">
                              {completed
                                ? <svg width="13" height="13" viewBox="0 0 13 13"><circle cx="6.5" cy="6.5" r="6" fill={branch?.color}/><path d="M3.5 6.5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                : <span className="sb-dot" style={active ? { background: branch?.color } : {}} />
                              }
                            </span>
                            <span className="sb-tp-name">{tp.name}</span>
                            <span className="sb-note-badge">{tp.notes.length}</span>
                          </button>
                          <button
                            className={`sb-bm-btn ${saved ? 'saved' : ''}`}
                            title={saved ? 'Remove bookmark' : 'Bookmark'}
                            onClick={e => { e.stopPropagation(); toggleBookmark(tp.id) }}
                          >
                            <svg width="12" height="12" fill={saved ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                            </svg>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            ))}
          </nav>
        )}

        {tab === 'bookmarks' && (
          <div className="sb-nav">
            {bookmarkedTopics.length === 0 ? (
              <div className="sb-bm-empty">
                <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2" opacity="0.3">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
                <p>No bookmarks yet</p>
                <span>Tap the 🔖 icon on any topic to save it</span>
              </div>
            ) : (
              bookmarkedTopics.map(({ branch: b, chapter, topic }) => (
                <button
                  key={topic.id}
                  className={`sb-bm-row ${activeTopic === topic.id ? 'active' : ''}`}
                  style={activeTopic === topic.id ? { borderLeftColor: b.color, color: b.color } : {}}
                  onClick={() => handleBookmarkClick({ branch: b, chapter, topic })}
                >
                  <span className="sb-bm-icon" style={{ color: b.color }}>{b.icon}</span>
                  <div className="sb-bm-text">
                    <div className="sb-bm-topic">{topic.name}</div>
                    <div className="sb-bm-ch">{b.name} · {chapter.name}</div>
                  </div>
                  <button
                    className="sb-bm-del"
                    title="Remove"
                    onClick={e => { e.stopPropagation(); toggleBookmark(topic.id) }}
                  >
                    <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </button>
              ))
            )}
          </div>
        )}

      </aside>
    </>
  )
}
