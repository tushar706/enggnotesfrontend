import { useState, useRef, useEffect } from 'react'
import Header from './Header'
import Sidebar from './Sidebar'
import TableOfContents from './TableOfContents'
import Footer from './Footer'
import { useReadingProgress } from '../hooks/useReadingProgress'
import './ReaderPage.css'

export default function ReaderPage({ db, onAdminClick }) {
  const [activeBranch,  setActiveBranch]  = useState(db[0]?.id)
  const [activeChapter, setActiveChapter] = useState(db[0]?.chapters[0]?.id)
  const [activeTopic,   setActiveTopic]   = useState(db[0]?.chapters[0]?.topics[0]?.id)
  const [sideOpen,      setSideOpen]      = useState(false)
  const [activeNote,    setActiveNote]    = useState(null)
  const [visible,       setVisible]       = useState(new Set())
  const [completed,     setCompleted]     = useState(new Set())

  const mainRef = useRef(null)
  const progress = useReadingProgress(mainRef)

  const branch  = db.find(b => b.id === activeBranch)
  const chapter = branch?.chapters.find(c => c.id === activeChapter)
  const topic   = chapter?.topics.find(t => t.id === activeTopic)
  const notes   = topic?.notes || []

  const allTopics = branch?.chapters.flatMap(ch =>
    ch.topics.map(t => ({ ...t, chId: ch.id }))
  ) || []
  const tIdx = allTopics.findIndex(t => t.id === activeTopic)
  const prev = tIdx > 0 ? allTopics[tIdx - 1] : null
  const next = tIdx < allTopics.length - 1 ? allTopics[tIdx + 1] : null

  const pickBranch = (b) => {
    setActiveBranch(b.id)
    const ch = b.chapters[0]
    setActiveChapter(ch.id)
    setActiveTopic(ch.topics[0].id)
    setVisible(new Set()); setActiveNote(null)
    if (mainRef.current) mainRef.current.scrollTop = 0
  }

  const pickTopic = (chId, tpId) => {
    setActiveChapter(chId); setActiveTopic(tpId)
    setVisible(new Set()); setActiveNote(null)
    setTimeout(() => { if (mainRef.current) mainRef.current.scrollTop = 0 }, 40)
  }

  // Mark complete at 90%
  useEffect(() => {
    if (progress >= 90 && topic)
      setCompleted(p => new Set([...p, topic.id]))
  }, [progress, topic])

  // Staggered reveal on topic change
  useEffect(() => {
    setVisible(new Set())
    notes.forEach((n, i) => {
      setTimeout(() => setVisible(p => new Set([...p, n.id])), 60 + i * 75)
    })
  }, [activeTopic])

  // IntersectionObserver → active TOC item
  useEffect(() => {
    const container = mainRef.current
    if (!container || !notes.length) return
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) setActiveNote(parseInt(e.target.dataset.noteId))
      })
    }, { root: container, rootMargin: '-15% 0px -65% 0px', threshold: 0 })
    setTimeout(() => {
      notes.forEach(n => {
        const el = document.getElementById(`note-${n.id}`)
        if (el) { el.dataset.noteId = n.id; obs.observe(el) }
      })
    }, 150)
    return () => obs.disconnect()
  }, [activeTopic, notes])

  return (
    <div className="reader-root">
      <Header
        db={db} activeBranch={activeBranch}
        onBranchSelect={pickBranch} onAdminClick={onAdminClick}
        progress={progress} onMenuClick={() => setSideOpen(true)}
      />

      <div className="reader-body">
        <Sidebar
          branch={branch} activeTopic={activeTopic}
          onTopicSelect={pickTopic} isOpen={sideOpen}
          onClose={() => setSideOpen(false)} completedTopics={completed}
        />

        <main className="reader-main" ref={mainRef}>
          {/* Mobile bar */}
          <div className="mob-bar">
            <button className="mob-btn" onClick={() => setSideOpen(true)}>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/>
              </svg>
              Topics
            </button>
            <span className="mob-current">{topic?.name}</span>
          </div>

          <div className="reader-content">
            {/* Breadcrumb */}
            <div className="breadcrumb">
              <span>{branch?.name}</span>
              <span className="bc-sep">/</span>
              <span>{chapter?.name}</span>
              <span className="bc-sep">/</span>
              <span style={{ color: branch?.color, fontWeight: 700 }}>{topic?.name}</span>
            </div>

            {/* Topic header */}
            <div className="topic-head">
              <div className="topic-meta">
                <span className="topic-badge" style={{ background: branch?.color }}>{branch?.icon} {branch?.name}</span>
                <span className="topic-notecount">{notes.length} notes</span>
              </div>
              <h1 className="topic-title">{topic?.name}</h1>
            </div>

            {/* Note cards */}
            <div className="notes-wrap">
              {notes.map((note) => (
                <div
                  key={note.id}
                  id={`note-${note.id}`}
                  className={`note-card ${visible.has(note.id) ? 'show' : ''}`}
                >
                  <div className="nc-head">
                    <span className="nc-num" style={{ background: branch?.color }}>{note.displayOrder}</span>
                    <h3 className="nc-title">{note.title}</h3>
                  </div>
                  <div className="nc-body">
                    <div className="note-content" dangerouslySetInnerHTML={{ __html: note.content }} />

                    {/* Images below content */}
                    {note.images?.length > 0 && (
                      <div className="note-images">
                        {note.images.map((img, i) => (
                          <figure key={img.id || i} className="note-figure">
                            <a href={img.url} target="_blank" rel="noreferrer">
                              <img
                                src={img.url}
                                alt={img.caption || `Figure ${i+1}`}
                                className="note-img"
                                loading="lazy"
                              />
                            </a>
                            <figcaption className="note-figcaption">
                              <span className="fig-label">Fig {i+1}:</span> {img.caption || 'Diagram'}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Prev / Next */}
            <div className="topic-nav">
              {prev
                ? <button className="tnav prev" onClick={() => pickTopic(prev.chId, prev.topic_id)}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
                    <div><div className="tnav-label">Previous</div><div className="tnav-name">{prev.topic}</div></div>
                  </button>
                : <div />}
              {next &&
                <button className="tnav next" style={{ '--c': branch?.color }} onClick={() => pickTopic(next.chId, next.topic_id)}>
                  <div><div className="tnav-label">Next</div><div className="tnav-name">{next.topic}</div></div>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                </button>}
            </div>
          </div>

          {/* Footer */}
          <Footer branchColor={branch?.color} />
        </main>

        <TableOfContents notes={notes} activeNote={activeNote} branchColor={branch?.color} />
      </div>
    </div>
  )
}
