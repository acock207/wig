import { useEffect, useState } from 'react'

export default function LoadingScreen() {
  const phrases = ['Enhancing Your Beauty…', 'Preparing Your Perfect Look…']
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % phrases.length), 2400)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="min-h-screen lux-loader flex items-center justify-center relative overflow-hidden lux-noise">
      <svg className="absolute top-[-10%] left-0 right-0 waves-svg" height="220" viewBox="0 0 1440 220" preserveAspectRatio="none">
        <path className="hair-path" d="M0 100 C 240 40, 480 160, 720 100 C 960 40, 1200 160, 1440 100" fill="none" stroke="#A06CFF" strokeWidth="1.4" />
      </svg>
      <div className="relative z-10 text-center space-y-6 fade-scale" aria-live="polite">
        <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/8 text-nearwhite shadow-soft">
          <span className="text-2xl font-serif">WigShop</span>
        </div>
        <div className="loader-ring mx-auto" />
        <p className="shimmer-text text-lg font-serif">{phrases[index]}</p>
      </div>
    </div>
  )
}
