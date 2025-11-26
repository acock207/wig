import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

export default function RouteSpinner() {
  const location = useLocation()
  const [show, setShow] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    // Show spinner briefly on route changes
    if (timer.current) window.clearTimeout(timer.current)
    setShow(true)
    timer.current = window.setTimeout(() => setShow(false), 400)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [location.pathname])

  if (!show) return null
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 flex items-center justify-center">
      <div className="w-12 h-12 rounded-full border-4 border-white/30 border-t-purple-500 animate-spin" />
    </div>
  )
}

