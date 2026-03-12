import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import Header from './Header'
import Sidebar from './Sidebar'
import TableOfContents from './TableOfContents'
import Footer from './Footer'
import SearchModal from './SearchModal'
import Celebration from './Celebration'
import MobileNav from './MobileNav'
import { useReadingProgress } from '../hooks/useReadingProgress'
import './ReaderPage.css'

export default function ReaderPage({ db, onAdminClick }) {
  const { completedTopics, markComplete, toggleBookmark, isBookmarked, bookmarks } = useApp()

  const [activeBranch,  setActiveBranch]  = useState(db[0]?.id)
  const [activeChapter, setActiveChapter] = useState(db[0]?.chapters[0]?.id)
  const [activeTopic,   setActiveTopic]   = useState(db[0]?.chapters[0]?.topics[0]?.id)
  const [sideOpen,      setSideOpen]      = useState(false)
  const [showSearch,    setShowSearch]    = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const [activeNote,    setActiveNote]    = useState(null)
  const [visible,       setVisible]       = useState(new Set())

  const mainRef   = useRef(null)
  const celebRef  = useRef(new Set())
  const progress  = useReadingProgress(mainRef)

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

  const pickTopic = useCallback((chId, tpId) => {
    setActiveChapter(chId); setActiveTopic(tpId)
    setVisible(new Set()); setActiveNote(null)
    setTimeout(() => { if (mainRef.current) mainRef.current.scrollTop = 0 }, 40)
  }, [])

  const onNavigate = useCallback((targetBranch, targetChapter, targetTopic) => {
    if (targetBranch.id !== activeBranch) setActiveBranch(targetBranch.id)
    setActiveChapter(targetChapter.id)
    setActiveTopic(targetTopic.id)
    setVisible(new Set()); setActiveNote(null)
    setTimeout(() => { if (mainRef.current) mainRef.current.scrollTop = 0 }, 40)
    setSideOpen(false)
  }, [activeBranch])

  // Keyboard shortcut: Ctrl+K / Cmd+K for search
  useEffect(() => {
    const handler = e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setShowSearch(v => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Completion detection at 90% scroll
  useEffect(() => {
    if (
      progress >= 90 &&
      topic &&
      !completedTopics.has(topic.id) &&
      !celebRef.current.has(topic.id)
    ) {
      celebRef.current.add(topic.id)
      markComplete(topic.id)
      setShowCelebration(true)
    }
  }, [progress, topic?.id])

  // Staggered note reveal on topic change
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

  const bookmarkCount = bookmarks.size

  const readingTime = useMemo(() => {
    if (!notes.length) return 0
    const text = notes
      .map(n => (n.title || '') + ' ' + (n.content || '').replace(/<[^>]+>/g, ''))
      .join(' ')
    const words = text.trim().split(/\s+/).filter(Boolean).length
    return Math.max(1, Math.ceil(words / 200))
  }, [notes])

  return (
    <div className="reader-root">
      {showSearch && (
        <SearchModal
          db={db}
          onNavigate={onNavigate}
          onClose={() => setShowSearch(false)}
        />
      )}

      {showCelebration && (
        <Celebration
          color={branch?.color}
          onDone={() => setShowCelebration(false)}
        />
      )}

      <Header
        db={db} activeBranch={activeBranch}
        onBranchSelect={pickBranch} onAdminClick={onAdminClick}
        progress={progress} onMenuClick={() => setSideOpen(true)}
        onSearchClick={() => setShowSearch(true)}
      />

      <div className="reader-body">
        <Sidebar
          db={db}
          branch={branch} activeTopic={activeTopic}
          onTopicSelect={pickTopic} onNavigate={onNavigate}
          isOpen={sideOpen} onClose={() => setSideOpen(false)}
          completedTopics={completedTopics}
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
            <button
              className={`mob-bm-btn ${isBookmarked(topic?.id) ? 'saved' : ''}`}
              onClick={() => topic && toggleBookmark(topic.id)}
              title={isBookmarked(topic?.id) ? 'Remove bookmark' : 'Bookmark this topic'}
            >
              <svg width="15" height="15" fill={isBookmarked(topic?.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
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
                <span className="topic-readtime">
                  <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                  {readingTime} min read
                </span>
                {completedTopics.has(topic?.id) && (
                  <span className="topic-completed-badge">✓ Completed</span>
                )}
                <button
                  className={`bm-btn ${isBookmarked(topic?.id) ? 'saved' : ''}`}
                  onClick={() => topic && toggleBookmark(topic.id)}
                  title={isBookmarked(topic?.id) ? 'Remove bookmark' : 'Save for later'}
                >
                  <svg width="14" height="14" fill={isBookmarked(topic?.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                  </svg>
                  {isBookmarked(topic?.id) ? 'Saved' : 'Save'}
                </button>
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
                    {note.images?.length > 0 && (
                      <div className="note-images">
                        {note.images.map((img, i) => (
                          <figure key={img.id || i} className="note-figure">
                            <a href={img.url} target="_blank" rel="noreferrer">
                              <img src={img.url} alt={img.caption || `Figure ${i+1}`} className="note-img" loading="lazy" />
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
                ? <button className="tnav prev" onClick={() => pickTopic(prev.chId, prev.id)}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
                    <div><div className="tnav-label">Previous</div><div className="tnav-name">{prev.name}</div></div>
                  </button>
                : <div />}
              {next &&
                <button className="tnav next" style={{ '--c': branch?.color }} onClick={() => pickTopic(next.chId, next.id)}>
                  <div><div className="tnav-label">Next</div><div className="tnav-name">{next.name}</div></div>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                </button>}
            </div>
          </div>

          <Footer branchColor={branch?.color} />
        </main>

        <TableOfContents notes={notes} activeNote={activeNote} branchColor={branch?.color} />
      </div>

      <MobileNav
        onMenu={() => setSideOpen(true)}
        onSearch={() => setShowSearch(true)}
        onBookmarks={() => { setSideOpen(true) }}
        bookmarkCount={bookmarkCount}
      />
    </div>
  )
}
