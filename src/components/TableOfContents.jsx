import './TableOfContents.css'

export default function TableOfContents({ notes, activeNote, branchColor }) {
  const scrollTo = (id) => {
    document.getElementById(`note-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <aside className="toc">
      <p className="toc-heading">On this page</p>
      <nav>
        {notes.map(n => (
          <button
            key={n.id}
            className={`toc-item ${activeNote === n.id ? 'active' : ''}`}
            style={activeNote === n.id ? { color: branchColor, borderLeftColor: branchColor } : {}}
            onClick={() => scrollTo(n.id)}
          >
            <span className="toc-num" style={activeNote === n.id ? { background: branchColor, color: '#fff', borderColor: branchColor } : {}}>
              {n.order}
            </span>
            <span>{n.title}</span>
          </button>
        ))}
      </nav>
      <div className="toc-footer">
        <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        Scroll to track progress
      </div>
    </aside>
  )
}
