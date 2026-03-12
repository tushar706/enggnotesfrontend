import { useTheme } from '../context/ThemeContext'
import { useApp } from '../context/AppContext'
import './Header.css'

export default function Header({ db, activeBranch, onBranchSelect, onAdminClick, progress, onMenuClick, onSearchClick }) {
  const { dark, toggle } = useTheme()
  const { streak } = useApp()
  const branch = db.find(b => b.id === activeBranch)

  return (
    <>
      <div className="top-banner">
        <span className="top-banner-text">
          <span className="tb-pill">GATE</span>
          <span className="tb-sep">|</span>
          <span className="tb-pill">ESE</span>
          <span className="tb-sep">|</span>
          <span className="tb-pill">JE</span>
          <span className="tb-tagline">Engineering Notes for every competitive exam</span>
        </span>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%`, background: branch?.color || '#f59e0b' }} />
      </div>

      <header className="site-header">
        <div className="header-inner">
          <button className="hamburger" onClick={onMenuClick} aria-label="Menu">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          <div className="logo">
            <span>Engg</span>
            <span style={{ color: branch?.color || '#f59e0b' }}>Notes</span>
            <span>Hub</span>
          </div>

          <nav className="branch-nav">
            {db.map(b => (
              <button
                key={b.id}
                className={`branch-tab ${activeBranch === b.id ? 'active' : ''}`}
                style={activeBranch === b.id ? { color: b.color, borderBottomColor: b.color } : {}}
                onClick={() => onBranchSelect(b)}
              >
                <span>{b.icon}</span>
                <span className="branch-label">{b.name}</span>
              </button>
            ))}
          </nav>

          <div className="header-right">
            {streak.count > 0 && (
              <div className="streak-badge" title={`${streak.count}-day reading streak!`}>
                🔥 <span>{streak.count}</span>
              </div>
            )}

            <div className="progress-pill">
              <svg width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.25" fill="none"/>
                <circle cx="7" cy="7" r="5.5" stroke={branch?.color || '#f59e0b'} strokeWidth="1.5" fill="none"
                  strokeDasharray={`${2 * Math.PI * 5.5}`}
                  strokeDashoffset={`${2 * Math.PI * 5.5 * (1 - progress / 100)}`}
                  strokeLinecap="round" transform="rotate(-90 7 7)"
                  style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                />
              </svg>
              <span>{progress}%</span>
            </div>

            <button className="icon-btn" onClick={onSearchClick} title="Search (Ctrl+K)" aria-label="Search">
              <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>

            <button className="icon-btn" onClick={toggle} title={dark ? 'Light mode' : 'Dark mode'}>
              {dark ? (
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>

            <button className="admin-btn" onClick={onAdminClick}>
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              <span>Admin</span>
            </button>
          </div>
        </div>
      </header>
    </>
  )
}
