import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Star, BadgeCheck, PhoneCall, Check, MessageCircle } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { distanceKm, formatDistance, FALLBACK_LOCATION } from '../utils/geo.js'
import DietMark from '../components/DietMark.jsx'

export default function ProfileDetail() {
  const { id } = useParams()
  const { users, currentUser, sendRequest, requests, requireAuth } = useApp()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)

  const user = users.find((u) => u.id === id)

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-5 py-10 text-center">
        <p className="text-ink-soft">That profile doesn’t exist.</p>
        <Link to="/browse" className="text-teal underline underline-offset-2">
          Back to browse
        </Link>
      </div>
    )
  }

  const myLat = currentUser?.lat ?? FALLBACK_LOCATION.lat
  const myLng = currentUser?.lng ?? FALLBACK_LOCATION.lng
  const dist = distanceKm(myLat, myLng, user.lat, user.lng)
  const alreadySent = requests.some(
    (r) => r.fromUserId === currentUser?.id && r.toUserId === user.id
  )

  async function handleSend(e) {
    e.preventDefault()
    if (!requireAuth('Log in to request a callback.', `/profile/${user.id}`)) return
    const ok = await sendRequest(user, message.trim())
    if (ok) {
      setShowForm(false)
      setMessage('')
    }
  }

  function handleRequestClick() {
    if (!requireAuth('Log in to request a callback.', `/profile/${user.id}`)) return
    setShowForm(true)
  }

  function handleMessageClick() {
    if (!requireAuth('Log in to send a message.', `/profile/${user.id}`)) return
    navigate(`/chat/${user.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink mb-5"
      >
        <ArrowLeft size={15} />
        Back
      </button>

      <div className="bg-card border border-line rounded-card p-6">
        <div className="flex items-start gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-paper font-display font-semibold text-lg shrink-0 overflow-hidden"
            style={{ backgroundColor: user.color }}
          >
            {user.avatarPhoto ? (
              <img src={user.avatarPhoto} alt="" className="w-full h-full object-cover" />
            ) : (
              user.initials
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display font-semibold text-xl text-ink">
                {user.name}
              </h1>
              {user.verified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-teal">
                  <BadgeCheck size={14} />
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-ink-soft">
              {user.category} · {user.gender} · {formatDistance(dist)} away
            </p>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft mt-1">
              <Star size={14} className="fill-marigold text-marigold" />
              {user.rating}
            </span>
          </div>
        </div>

        <p className="text-ink mt-5 leading-relaxed">{user.bio}</p>

        {user.gallery?.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mt-5">
            {user.gallery.map((src, i) => (
              <img
                key={i}
                src={src}
                alt=""
                className="rounded-card w-full h-32 object-cover border border-line"
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-line">
          {user.dietCooked && (
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-1.5">
                Diet cooked
              </p>
              <DietMark diet={user.dietCooked} />
            </div>
          )}
          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-1.5">
              Rate
            </p>
            <p className="font-mono text-sm text-ink">{user.price}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-1.5">
              Speaks
            </p>
            <div className="flex flex-wrap gap-1.5">
              {user.languages.map((l) => (
                <span key={l} className="chip">
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-line flex flex-wrap gap-2">
          {alreadySent ? (
            <div className="inline-flex items-center gap-2 text-teal font-medium text-sm">
              <Check size={16} />
              Callback request sent
            </div>
          ) : showForm ? (
            <form onSubmit={handleSend} className="space-y-3 w-full">
              <textarea
                autoFocus
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                placeholder={`Say a little about what you need from ${user.name.split(' ')[0]}…`}
                className="w-full px-4 py-3 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none resize-none"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-card bg-teal text-paper font-medium hover:bg-teal-light transition-colors"
                >
                  Send request
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-card border border-line text-ink-soft font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={handleRequestClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-card bg-marigold text-ink font-medium hover:bg-marigold-dark transition-colors"
            >
              <PhoneCall size={16} />
              Request a callback
            </button>
          )}

          {!showForm && (
            <button
              onClick={handleMessageClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-card border border-line text-ink font-medium hover:border-teal transition-colors"
            >
              <MessageCircle size={16} />
              Message
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
