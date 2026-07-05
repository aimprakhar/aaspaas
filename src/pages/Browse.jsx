import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { distanceKm, FALLBACK_LOCATION } from '../utils/geo.js'
import { CATEGORIES } from '../data/mockUsers.js'
import UserCard from '../components/UserCard.jsx'
import FilterPanel from '../components/FilterPanel.jsx'

const DEFAULT_FILTERS = {
  category: null,
  gender: null,
  diet: null,
  languages: [],
  maxDistance: 25,
}

export default function Browse() {
  const { currentUser, users, isLoggedIn } = useApp()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [showFilters, setShowFilters] = useState(false)

  const myLat = currentUser?.lat ?? FALLBACK_LOCATION.lat
  const myLng = currentUser?.lng ?? FALLBACK_LOCATION.lng

  const results = useMemo(() => {
    const withDistance = users
      .filter((u) => u.id !== currentUser?.id)
      .map((u) => ({
        ...u,
        _distance: distanceKm(myLat, myLng, u.lat, u.lng),
      }))

    return withDistance
      .filter((u) => {
        if (query.trim()) {
          const q = query.trim().toLowerCase()
          const haystack = `${u.name} ${u.category} ${u.bio}`.toLowerCase()
          if (!haystack.includes(q)) return false
        }
        if (filters.category && u.category !== filters.category) return false
        if (filters.gender && u.gender !== filters.gender) return false
        if (filters.diet && u.dietCooked !== filters.diet) return false
        if (
          filters.languages.length > 0 &&
          !filters.languages.every((l) => u.languages.includes(l))
        )
          return false
        if (u._distance != null && u._distance > filters.maxDistance) return false
        return true
      })
      .sort((a, b) => (a._distance ?? 999) - (b._distance ?? 999))
  }, [users, currentUser, myLat, myLng, query, filters])

  const categoryOptions = useMemo(() => {
    const set = new Set(CATEGORIES)
    users.forEach((u) => {
      if (u.category) set.add(u.category)
    })
    return Array.from(set).sort()
  }, [users])

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    (filters.gender ? 1 : 0) +
    (filters.diet ? 1 : 0) +
    filters.languages.length

  return (
    <div className="max-w-6xl mx-auto px-5 py-6">
      <div className="mb-5">
        <h1 className="font-display font-semibold text-2xl text-ink">
          People near you
        </h1>
        <p className="text-sm text-ink-soft mt-1">
          Showing {results.length} {results.length === 1 ? 'match' : 'matches'} around
          {isLoggedIn ? ' your location' : ' central Hyderabad — log in to use your exact location'}
        </p>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, skill, or keyword…"
            className="w-full pl-10 pr-4 py-2.5 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
          />
        </div>
        <button
          onClick={() => setShowFilters((s) => !s)}
          className={`md:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-card border text-sm font-medium transition-colors ${
            showFilters
              ? 'bg-teal text-paper border-teal'
              : 'bg-card border-line text-ink-soft'
          }`}
        >
          <SlidersHorizontal size={15} />
          {activeFilterCount > 0 && (
            <span className="font-mono text-xs">{activeFilterCount}</span>
          )}
        </button>
      </div>

      <div className="grid md:grid-cols-[220px_1fr] gap-6">
        <aside
          className={`${
            showFilters ? 'block' : 'hidden'
          } md:block bg-card border border-line rounded-card p-4 h-fit md:sticky md:top-24 relative`}
        >
          <button
            onClick={() => setShowFilters(false)}
            className="md:hidden absolute top-4 right-4 text-ink-soft"
          >
            <X size={16} />
          </button>
          <FilterPanel filters={filters} setFilters={setFilters} categoryOptions={categoryOptions} />
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-line rounded-card">
              <p className="font-display font-semibold text-ink mb-1">
                No one matches yet
              </p>
              <p className="text-sm text-ink-soft">
                Try widening your distance range or clearing a filter.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {results.map((u) => (
                <UserCard key={u.id} user={u} distanceKm={u._distance} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
