import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

function timeAgo(ts) {
  const mins = Math.round((Date.now() - ts) / 60000)
  if (mins < 60) return `${mins}m`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h`
  return `${Math.round(hrs / 24)}d`
}

export default function PostComments({ post }) {
  const { getUserById, currentUser, addComment, requireAuth } = useApp()
  const [text, setText] = useState('')
  const comments = post.comments || []

  function handleSubmit(e) {
    e.preventDefault()
    if (!requireAuth('Log in to comment.')) return
    if (!text.trim()) return
    addComment(post.id, text)
    setText('')
  }

  return (
    <div className="mt-3 pt-3 border-t border-line space-y-3">
      {comments.length === 0 ? (
        <p className="text-sm text-ink-soft">No comments yet — be the first.</p>
      ) : (
        <ul className="space-y-2.5">
          {comments.map((c) => {
            const author = getUserById(c.authorId)
            return (
              <li key={c.id} className="flex items-start gap-2.5">
                <Link to={author ? `/profile/${author.id}` : '#'} className="shrink-0">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-paper font-display font-semibold text-[10px] overflow-hidden"
                    style={{ backgroundColor: author?.color || '#0F4C4C' }}
                  >
                    {author?.avatarPhoto ? (
                      <img src={author.avatarPhoto} alt="" className="w-full h-full object-cover" />
                    ) : (
                      author?.initials || '?'
                    )}
                  </div>
                </Link>
                <div className="min-w-0 flex-1 bg-paper rounded-card px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-display font-semibold text-ink">
                      {author?.name || 'Someone'}
                    </span>
                    <span className="text-xs font-mono text-ink-soft">{timeAgo(c.createdAt)}</span>
                  </div>
                  <p className="text-sm text-ink mt-0.5">{c.text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-paper font-display font-semibold text-[10px] shrink-0 overflow-hidden"
          style={{ backgroundColor: currentUser?.color || '#0F4C4C' }}
        >
          {currentUser?.initials || '?'}
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment…"
          className="flex-1 px-3 py-1.5 rounded-full border border-line bg-paper text-sm text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="w-8 h-8 rounded-full bg-teal text-paper flex items-center justify-center disabled:opacity-40 hover:bg-teal-light transition-colors shrink-0"
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  )
}
