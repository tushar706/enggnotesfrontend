import { useState, useEffect } from 'react'

export function useReadingProgress(containerRef) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = containerRef?.current
    if (!el) return
    const calc = () => {
      const { scrollTop, scrollHeight, clientHeight } = el
      const scrollable = scrollHeight - clientHeight
      setProgress(scrollable > 0 ? Math.round((scrollTop / scrollable) * 100) : 0)
    }
    el.addEventListener('scroll', calc, { passive: true })
    calc()
    return () => el.removeEventListener('scroll', calc)
  }, [containerRef])

  return progress
}
