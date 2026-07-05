import { useState } from 'react'
import { Check, X, Clock } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

function timeAgo(ts) {
  const mins = Math.round((Date.now() - ts) / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.round(hrs / 24)}d ago`
}

function StatusPill({ status }) {
  const map = {
    pending: { label: 'Pending', cls: 'text-marigold-dark' },
    accepted: { label: 'Accepted', cls: 'text-veg' },
    declined: { label: 'Declined', cls: 'text-nonveg' },
  }
  const s = map[status] || map.pending
  return <span className={`text-xs font-mono font-medium ${s.cls}`}>{s.label}</span>
}

export default function Requests() {
  const { currentUser, requests, respondToRequest } = useApp()
  const [tab, setTab] = useState('received')

  const sent = requests.filter((r) => r.fromUserId === currentUser?.id)
  const received = requests
    .filter((r) => r.toUserId === currentUser?.id)
    .sort((a, b) => b.createdAt - a.createdAt)

  const list = tab === 'received' ? received : sent

  return (
    <div className="max-w-2xl mx-auto px-5 py-6">
      <h1 className="font-display font-semibold text-2xl text-ink mb-1">
        Callback requests
      </h1>
      <p className="text-sm text-ink-soft mb-5">
        Requests you've received from nearby people, and ones you've sent.
      </p>

      <div className="inline-flex bg-card border border-line rounded-full p-1 mb-6">
        {[
          { key: 'received', label: `Received (${received.length})` },
          { key: 'sent', label: `Sent (${sent.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-teal text-paper' : 'text-ink-soft'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-line rounded-card">
          <p className="font-display font-semibold text-ink mb-1">Nothing here yet</p>
          <p className="text-sm text-ink-soft">
            {tab === 'received'
              ? 'When someone nearby wants to reach you, it’ll show up here.'
              : 'Requests you send from a profile page will show up here.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((r) => (
            <li
              key={r.id}
              className="bg-card border border-line rounded-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display font-semibold text-ink truncate">
                    {tab === 'received' ? r.fromName : r.toName}
                  </p>
                  {r.message && (
                    <p className="text-sm text-ink-soft mt-1">{r.message}</p>
                  )}
                </div>
                <StatusPill status={r.status} />
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-line">
                <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-soft">
                  <Clock size={12} />
                  {timeAgo(r.createdAt)}
                </span>

                {tab === 'received' && r.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => respondToRequest(r.id, 'accepted')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-veg/10 text-veg text-xs font-medium hover:bg-veg/20 transition-colors"
                    >
                      <Check size={13} />
                      Accept
                    </button>
                    <button
                      onClick={() => respondToRequest(r.id, 'declined')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-nonveg/10 text-nonveg text-xs font-medium hover:bg-nonveg/20 transition-colors"
                    >
                      <X size={13} />
                      Decline
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
