import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

function timeAgo(ts) {
  const mins = Math.round((Date.now() - ts) / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.round(hrs / 24)}d ago`
}

export default function Chat() {
  const { currentUser, conversations, getUserById } = useApp()

  const mine = conversations
    .filter((c) => c.participantIds.includes(currentUser.id))
    .map((c) => {
      const otherId = c.participantIds.find((id) => id !== currentUser.id)
      const other = getUserById(otherId)
      const last = c.messages[c.messages.length - 1]
      return { ...c, other, last }
    })
    .filter((c) => c.other)
    .sort((a, b) => b.last.createdAt - a.last.createdAt)

  return (
    <div className="max-w-lg mx-auto px-5 py-6">
      <h1 className="font-display font-semibold text-2xl text-ink mb-1">Messages</h1>
      <p className="text-sm text-ink-soft mb-5">
        Conversations you've started from a profile page.
      </p>

      {mine.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-line rounded-card">
          <p className="font-display font-semibold text-ink mb-1">No conversations yet</p>
          <p className="text-sm text-ink-soft">
            Visit a profile and tap "Message" to start one.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {mine.map((c) => (
            <li key={c.key}>
              <Link
                to={`/chat/${c.other.id}`}
                className="flex items-center gap-3 bg-card border border-line rounded-card p-3 hover:border-teal transition-colors"
              >
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-paper font-display font-semibold text-xs shrink-0 overflow-hidden"
                  style={{ backgroundColor: c.other.color }}
                >
                  {c.other.avatarPhoto ? (
                    <img src={c.other.avatarPhoto} alt="" className="w-full h-full object-cover" />
                  ) : (
                    c.other.initials
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-sm text-ink truncate">
                    {c.other.name}
                  </p>
                  <p className="text-sm text-ink-soft truncate">
                    {c.last.senderId === currentUser.id ? 'You: ' : ''}
                    {c.last.text}
                  </p>
                </div>
                <span className="text-xs font-mono text-ink-soft shrink-0">
                  {timeAgo(c.last.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
