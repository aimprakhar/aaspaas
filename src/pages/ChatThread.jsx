import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function ChatThread() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { currentUser, getUserById, getConversation, sendMessage } = useApp()
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  const other = getUserById(userId)
  const conversation = getConversation(userId)
  const messages = conversation?.messages || []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  if (!other) {
    return (
      <div className="max-w-lg mx-auto px-5 py-10 text-center">
        <p className="text-ink-soft">That person doesn’t exist.</p>
        <Link to="/browse" className="text-teal underline underline-offset-2">
          Back to browse
        </Link>
      </div>
    )
  }

  function handleSend(e) {
    e.preventDefault()
    if (!text.trim()) return
    sendMessage(other, text)
    setText('')
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-6 flex flex-col h-[calc(100vh-64px)]">
      <div className="flex items-center gap-3 pb-4 border-b border-line">
        <button onClick={() => navigate('/chat')} className="text-ink-soft hover:text-ink">
          <ArrowLeft size={18} />
        </button>
        <Link to={`/profile/${other.id}`} className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-paper font-display font-semibold text-xs shrink-0 overflow-hidden"
            style={{ backgroundColor: other.color }}
          >
            {other.avatarPhoto ? (
              <img src={other.avatarPhoto} alt="" className="w-full h-full object-cover" />
            ) : (
              other.initials
            )}
          </div>
          <span className="font-display font-semibold text-ink truncate">{other.name}</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-2">
        {messages.length === 0 && (
          <p className="text-center text-sm text-ink-soft py-8">
            Say hello to {other.name.split(' ')[0]}.
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === currentUser.id
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] px-3.5 py-2 rounded-card text-sm ${
                  mine ? 'bg-teal text-paper' : 'bg-card border border-line text-ink'
                }`}
              >
                {m.text}
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 pt-3 border-t border-line">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 px-4 py-2.5 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="w-10 h-10 rounded-full bg-teal text-paper flex items-center justify-center disabled:opacity-40 hover:bg-teal-light transition-colors shrink-0"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}
