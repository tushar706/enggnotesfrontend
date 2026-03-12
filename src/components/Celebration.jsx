import { useEffect, useState, useRef } from 'react'
import './Celebration.css'

const COLORS = ['#f59e0b','#10b981','#3b82f6','#8b5cf6','#ef4444','#06b6d4','#f97316','#ec4899','#84cc16']

export default function Celebration({ color, onDone }) {
  const [fading, setFading] = useState(false)

  const particles = useRef(
    Array.from({ length: 70 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: i < 12 ? (color || '#f59e0b') : COLORS[i % COLORS.length],
      delay: Math.random() * 0.9,
      duration: 2.4 + Math.random() * 1.6,
      size: 7 + Math.random() * 10,
      rotation: Math.random() * 360,
      isRect: Math.random() > 0.45,
      wobble: Math.random() > 0.5 ? 1 : -1,
    }))
  ).current

  const dismiss = () => {
    setFading(true)
    setTimeout(onDone, 420)
  }

  useEffect(() => {
    const t = setTimeout(dismiss, 3400)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className={`celeb-overlay ${fading ? 'celeb-fade' : ''}`} onClick={dismiss}>
      <div className="celeb-canvas" aria-hidden="true">
        {particles.map(p => (
          <div
            key={p.id}
            className="celeb-piece"
            style={{
              left: `${p.x}%`,
              backgroundColor: p.color,
              width: p.isRect ? p.size * 1.9 : p.size,
              height: p.size,
              borderRadius: p.isRect ? '3px' : '50%',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              '--wobble': p.wobble,
            }}
          />
        ))}
      </div>

      <div className="celeb-card" onClick={e => e.stopPropagation()}>
        <div className="celeb-emoji">🎉</div>
        <div className="celeb-title">Topic Complete!</div>
        <div className="celeb-sub">Excellent work, keep the momentum!</div>
        <button className="celeb-btn" style={{ background: color || '#f59e0b' }} onClick={dismiss}>
          Continue →
        </button>
      </div>
    </div>
  )
}
