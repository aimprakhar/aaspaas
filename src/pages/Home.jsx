import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { distanceKm, FALLBACK_LOCATION } from '../utils/geo.js'
import BannerCarousel from '../components/BannerCarousel.jsx'
import PostComposer from '../components/PostComposer.jsx'
import PostCard from '../components/PostCard.jsx'

export default function Home() {
  const { posts, isLoggedIn, currentUser, getUserById } = useApp()
  const [sortMode, setSortMode] = useState('nearby') // 'nearby' | 'recent'

  const myLat = currentUser?.lat ?? FALLBACK_LOCATION.lat
  const myLng = currentUser?.lng ?? FALLBACK_LOCATION.lng

  const feed = useMemo(() => {
    const withDistance = posts
      .filter((p) => !p.groupId)
      .map((p) => {
        const author = getUserById(p.authorId)
        const dist = author ? distanceKm(myLat, myLng, author.lat, author.lng) : null
        return { ...p, _distance: dist }
      })

    if (sortMode === 'nearby') {
      return withDistance.sort((a, b) => {
        const da = a._distance ?? 9999
        const db = b._distance ?? 9999
        if (Math.abs(da - db) > 0.5) return da - db
        return b.createdAt - a.createdAt
      })
    }
    return withDistance.sort((a, b) => b.createdAt - a.createdAt)
  }, [posts, myLat, myLng, sortMode, getUserById])

  return (
    <div className="max-w-xl mx-auto px-5 py-6">
      <BannerCarousel />

      {!isLoggedIn && (
        <div className="flex items-center justify-between gap-3 bg-card border border-line rounded-card p-4 mb-6">
          <p className="text-sm text-ink-soft">
            Browsing as a guest — log in to post, message, and send requests.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm font-medium text-teal shrink-0"
          >
            Log in
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      <PostComposer />

      <div className="flex items-center justify-between mt-6 mb-3">
        <p className="text-xs font-mono uppercase tracking-wide text-ink-soft">
          {sortMode === 'nearby' ? 'Sorted by distance from you' : 'Sorted by most recent'}
        </p>
        <div className="inline-flex bg-card border border-line rounded-full p-1">
          {[
            { key: 'nearby', label: 'Nearby' },
            { key: 'recent', label: 'Recent' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setSortMode(t.key)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                sortMode === t.key ? 'bg-teal text-paper' : 'text-ink-soft'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {feed.map((post) => (
          <PostCard key={post.id} post={post} showGroupTag distanceKm={post._distance} />
        ))}
      </div>
    </div>
  )
}
