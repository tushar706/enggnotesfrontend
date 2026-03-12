import { useState, useEffect } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { AppProvider } from './context/AppContext'
import ReaderPage from './components/ReaderPage'
import AdminPanel from './components/AdminPanel'
import { api } from './services/api'
import { DATABASE } from './data/database'

function normalizeLocalData(data) {
  return data.map(b => ({
    id: b.branch_id,
    name: b.branch,
    icon: b.icon,
    color: b.color,
    chapters: (b.chapters || []).map(ch => ({
      id: ch.chapter_id,
      name: ch.chapter,
      topics: (ch.topics || []).map(tp => ({
        id: tp.topic_id,
        name: tp.topic,
        notes: (tp.notes || []).map(n => ({
          ...n,
          displayOrder: n.order,
          images: n.images || [],
        })),
      })),
    })),
  }))
}

export default function App() {
  const [db,      setDb]      = useState([])
  const [view,    setView]    = useState('reader')
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await api.getBranches()
      setDb(res.data || [])
    } catch (err) {
      console.warn('API not available, using local data:', err.message)
      setDb(normalizeLocalData(DATABASE))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  if (loading) return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#0d1117', color: '#e2e8f0', gap: 16,
      fontFamily: 'Nunito, sans-serif'
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        border: '3px solid #30363d', borderTopColor: '#f59e0b',
        animation: 'spin 0.8s linear infinite'
      }}/>
      <div style={{ fontSize: 16, color: '#6e7681' }}>Loading notes…</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  return (
    <ThemeProvider>
      <AppProvider>
        {view === 'reader'
          ? <ReaderPage db={db} onAdminClick={() => setView('admin')} />
          : <AdminPanel db={db} setDb={setDb} onBack={() => { setView('reader'); loadData() }} />
        }
      </AppProvider>
    </ThemeProvider>
  )
}
