import { Link } from 'react-router-dom'
import { Star, BadgeCheck } from 'lucide-react'
import DietMark from './DietMark.jsx'
import { formatDistance } from '../utils/geo.js'

export default function UserCard({ user, distanceKm }) {
  return (
    <Link
      to={`/profile/${user.id}`}
      className="group block bg-card border border-line rounded-card p-4 hover:border-teal transition-colors"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-paper font-display font-semibold text-sm shrink-0"
          style={{ backgroundColor: user.color }}
        >
          {user.initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-ink truncate">
              {user.name}
            </h3>
            <span className="font-mono text-xs text-teal shrink-0">
              {formatDistance(distanceKm)}
            </span>
          </div>
          <p className="text-sm text-ink-soft">
            {user.category} · {user.gender}
          </p>
        </div>
      </div>

      <p className="text-sm text-ink-soft mt-3 line-clamp-2">{user.bio}</p>

      <div className="flex items-center flex-wrap gap-2 mt-3">
        {user.dietCooked && <DietMark diet={user.dietCooked} />}
        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft">
          <Star size={13} className="fill-marigold text-marigold" />
          {user.rating}
        </span>
        {user.verified && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal">
            <BadgeCheck size={13} />
            Verified
          </span>
        )}
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-line">
        <div className="flex gap-1 flex-wrap">
          {user.languages.slice(0, 3).map((l) => (
            <span key={l} className="chip">
              {l}
            </span>
          ))}
        </div>
        <span className="font-mono text-xs text-ink-soft shrink-0">{user.price}</span>
      </div>
    </Link>
  )
}
