import { useState } from 'react'
import { api } from '../services/api'
import './Footer.css'

export default function Footer({ branchColor }) {
  const [email, setEmail]     = useState('')
  const [status, setStatus]   = useState(null) // 'success' | 'error' | null
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    if (!email.trim()) return
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) { setStatus('error'); return }

    setLoading(true)
    try {
      await api.subscribe(email)
      setStatus('success')
      setEmail('')
    } catch(e) {
      setStatus('error')
    }
    setLoading(false)
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">

        {/* Newsletter section */}
        <div className="newsletter-section">
          <div className="nl-left">
            <div className="nl-badge" style={{ background: branchColor }}>📬 Newsletter</div>
            <h3 className="nl-title">Naye notes ka notification pao</h3>
            <p className="nl-sub">
              Jab bhi naya topic ya chapter add hoga — seedha inbox mein aayega.
              No spam, sirf genuine updates.
            </p>
            <div className="nl-features">
              <span>✅ New topics alert</span>
              <span>✅ GATE tips</span>
              <span>✅ Free, always</span>
            </div>
          </div>

          <div className="nl-right">
            {status === 'success' ? (
              <div className="nl-success">
                <div className="nl-success-icon">🎉</div>
                <div className="nl-success-title">Subscribe ho gaye!</div>
                <div className="nl-success-sub">
                  Naye notes aate hi tumhe email milega.
                </div>
                <button className="nl-reset" onClick={() => setStatus(null)}>
                  Aur email add karo
                </button>
              </div>
            ) : (
              <div className="nl-form">
                <label className="nl-label">Email address</label>
                <div className="nl-input-row">
                  <input
                    type="email"
                    className={`nl-input ${status === 'error' ? 'nl-err' : ''}`}
                    placeholder="tumhara@email.com"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setStatus(null) }}
                    onKeyDown={e => e.key === 'Enter' && handleSubscribe()}
                    disabled={loading}
                  />
                  <button
                    className="nl-btn"
                    style={{ background: branchColor }}
                    onClick={handleSubscribe}
                    disabled={loading}
                  >
                    {loading ? <span className="nl-spinner" /> : 'Subscribe →'}
                  </button>
                </div>
                {status === 'error' && (
                  <div className="nl-err-msg">⚠️ Valid email daalo</div>
                )}
                <p className="nl-privacy">
                  🔒 Email sirf updates ke liye — kabhi share nahi karenge
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider" />

        {/* Bottom bar */}
        <div className="footer-bottom">
          <div className="footer-logo">
            <span className="fl-engg">Engg</span>
            <span className="fl-notes" style={{ color: branchColor }}>Notes</span>
            <span className="fl-hub">Hub</span>
          </div>

          <div className="footer-links">
            <span>Free forever for students</span>
            <span className="fdot">·</span>
            <span>GATE · IES · PSU</span>
            <span className="fdot">·</span>
            <span>Mechanical · Civil · Electrical</span>
          </div>

          <div className="footer-copy">
            Made with ❤️ for engineering students · © {new Date().getFullYear()} EnggNotesHub
          </div>
        </div>

      </div>
    </footer>
  )
}
