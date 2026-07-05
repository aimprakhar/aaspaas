import { useState } from 'react'
import { Search } from 'lucide-react'
import { LANGUAGES } from '../data/mockUsers.js'

export default function FilterPanel({ filters, setFilters, categoryOptions = [] }) {
  const [categorySearch, setCategorySearch] = useState('')

  function toggle(key, value) {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? null : value,
    }))
  }

  function toggleLanguage(lang) {
    setFilters((prev) => {
      const has = prev.languages.includes(lang)
      return {
        ...prev,
        languages: has
          ? prev.languages.filter((l) => l !== lang)
          : [...prev.languages, lang],
      }
    })
  }

  function reset() {
    setFilters({
      category: null,
      gender: null,
      diet: null,
      languages: [],
      maxDistance: 25,
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-sm text-ink">Filters</h2>
        <button
          onClick={reset}
          className="text-xs text-ink-soft hover:text-teal underline underline-offset-2"
        >
          Reset
        </button>
      </div>

      <div>
        <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Category
        </p>
        <div className="relative mb-2">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            value={categorySearch}
            onChange={(e) => setCategorySearch(e.target.value)}
            placeholder="Search category…"
            className="w-full pl-7 pr-2.5 py-1.5 rounded-full border border-line bg-card text-xs text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
          {categoryOptions
            .filter((c) => c.toLowerCase().includes(categorySearch.toLowerCase()))
            .map((c) => (
              <button
                key={c}
                onClick={() => toggle('category', c)}
                className={`chip ${filters.category === c ? 'active' : ''}`}
              >
                {c}
              </button>
            ))}
          {categoryOptions.filter((c) => c.toLowerCase().includes(categorySearch.toLowerCase()))
            .length === 0 && <p className="text-xs text-ink-soft">No matching category.</p>}
        </div>
      </div>

      <div>
        <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Gender
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['Male', 'Female'].map((g) => (
            <button
              key={g}
              onClick={() => toggle('gender', g)}
              className={`chip ${filters.gender === g ? 'active' : ''}`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Diet cooked
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['Veg', 'Non-Veg', 'Both'].map((d) => (
            <button
              key={d}
              onClick={() => toggle('diet', d)}
              className={`chip ${filters.diet === d ? 'active' : ''}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Speaks
        </p>
        <div className="flex flex-wrap gap-1.5">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              onClick={() => toggleLanguage(l)}
              className={`chip ${filters.languages.includes(l) ? 'active' : ''}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-mono uppercase tracking-wide text-ink-soft">
            Within
          </p>
          <span className="text-xs font-mono text-teal">{filters.maxDistance} km</span>
        </div>
        <input
          type="range"
          min="1"
          max="30"
          value={filters.maxDistance}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, maxDistance: Number(e.target.value) }))
          }
          className="w-full accent-teal"
        />
      </div>
    </div>
  )
}
