import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AppCtx = createContext()

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
}

export function AppProvider({ children }) {
  const [bookmarks, setBookmarks] = useState(() => new Set(load('engg-bookmarks', [])))
  const [completedTopics, setCompleted] = useState(() => new Set(load('engg-completed', [])))
  const [streak, setStreak] = useState(() => load('engg-streak', { count: 0, lastDate: null }))

  useEffect(() => {
    const today = new Date().toDateString()
    setStreak(prev => {
      if (prev.lastDate === today) return prev
      const yesterday = new Date(Date.now() - 86400000).toDateString()
      const newCount = prev.lastDate === yesterday ? prev.count + 1 : 1
      const next = { count: newCount, lastDate: today }
      save('engg-streak', next)
      return next
    })
  }, [])

  const toggleBookmark = useCallback((topicId) => {
    setBookmarks(prev => {
      const next = new Set(prev)
      if (next.has(topicId)) next.delete(topicId)
      else next.add(topicId)
      save('engg-bookmarks', [...next])
      return next
    })
  }, [])

  const markComplete = useCallback((topicId) => {
    setCompleted(prev => {
      if (prev.has(topicId)) return prev
      const next = new Set(prev)
      next.add(topicId)
      save('engg-completed', [...next])
      return next
    })
  }, [])

  return (
    <AppCtx.Provider value={{
      bookmarks,
      completedTopics,
      streak,
      toggleBookmark,
      markComplete,
      isBookmarked: (id) => bookmarks.has(id),
      isCompleted: (id) => completedTopics.has(id),
    }}>
      {children}
    </AppCtx.Provider>
  )
}

export const useApp = () => useContext(AppCtx)
