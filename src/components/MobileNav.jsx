import './MobileNav.css'

export default function MobileNav({ onMenu, onSearch, onBookmarks, bookmarkCount, activeTab }) {
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <button className={`mnav-btn ${activeTab === 'menu' ? 'active' : ''}`} onClick={onMenu}>
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
        <span>Topics</span>
      </button>

      <button className="mnav-btn" onClick={onSearch}>
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <span>Search</span>
      </button>

      <button className={`mnav-btn ${activeTab === 'bookmarks' ? 'active' : ''}`} onClick={onBookmarks}>
        <div className="mnav-icon-wrap">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
          {bookmarkCount > 0 && <span className="mnav-badge">{bookmarkCount}</span>}
        </div>
        <span>Saved</span>
      </button>
    </nav>
  )
}
