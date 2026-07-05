import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'

export default function BannerCarousel() {
  const { banners } = useApp()
  const active = banners.filter((b) => b.active)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (active.length <= 1) return
    const t = setInterval(() => setIndex((i) => (i + 1) % active.length), 5000)
    return () => clearInterval(t)
  }, [active.length])

  if (active.length === 0) return null
  const banner = active[index % active.length]

  return (
    <div
      className="rounded-card px-6 py-8 mb-6 transition-colors"
      style={{ backgroundColor: banner.color }}
    >
      <h2 className="font-display font-semibold text-xl text-paper">{banner.title}</h2>
      <p className="text-paper/80 text-sm mt-1">{banner.subtitle}</p>
      {active.length > 1 && (
        <div className="flex gap-1.5 mt-4">
          {active.map((b, i) => (
            <button
              key={b.id}
              onClick={() => setIndex(i)}
              aria-label={`Show banner ${i + 1}`}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === index ? '20px' : '8px',
                backgroundColor: i === index ? '#F4EFE6' : 'rgba(244,239,230,0.4)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
