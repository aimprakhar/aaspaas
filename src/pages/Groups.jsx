import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Users, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const TAG_SUGGESTIONS = [
  'Cooking',
  'Fitness',
  'Parenting',
  'Music',
  'Language exchange',
  'Local',
  'Outdoors',
  'Crafts',
]

function CreateGroupForm({ onClose }) {
  const { createGroup } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState([])

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    const group = await createGroup({
      name: name.trim(),
      description: description.trim(),
      tags,
      coverSeed: name.trim().toLowerCase().replace(/\s+/g, '-'),
    })
    onClose()
    if (group) navigate(`/groups/${group.id}`)
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center px-5" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-card border border-line rounded-card p-6 max-w-md w-full relative space-y-4"
      >
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-ink-soft hover:text-ink">
          <X size={18} />
        </button>
        <h2 className="font-display font-semibold text-lg text-ink">Start a group</h2>

        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Group name"
          className="w-full px-4 py-3 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="What's this group about?"
          className="w-full px-4 py-3 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none resize-none"
        />
        <div>
          <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {TAG_SUGGESTIONS.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => toggleTag(t)}
                className={`chip ${tags.includes(t) ? 'active' : ''}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full px-4 py-3 rounded-card bg-teal text-paper font-medium disabled:opacity-40 hover:bg-teal-light transition-colors"
        >
          Create group
        </button>
      </form>
    </div>
  )
}

export default function Groups() {
  const { groups, requireAuth } = useApp()
  const [showCreate, setShowCreate] = useState(false)

  function handleCreateClick() {
    if (!requireAuth('Log in to start a group.', '/groups')) return
    setShowCreate(true)
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-semibold text-2xl text-ink">Groups</h1>
          <p className="text-sm text-ink-soft mt-1">
            Circles of people around a shared interest, nearby.
          </p>
        </div>
        <button
          onClick={handleCreateClick}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-card bg-teal text-paper text-sm font-medium hover:bg-teal-light transition-colors shrink-0"
        >
          <Plus size={16} />
          New group
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {groups.map((g) => (
          <Link
            key={g.id}
            to={`/groups/${g.id}`}
            className="block bg-card border border-line rounded-card overflow-hidden hover:border-teal transition-colors"
          >
            <img
              src={`https://picsum.photos/seed/${g.coverSeed}/500/220`}
              alt=""
              className="w-full h-28 object-cover"
            />
            <div className="p-4">
              <h3 className="font-display font-semibold text-ink">{g.name}</h3>
              <p className="text-sm text-ink-soft mt-1 line-clamp-2">{g.description}</p>
              <div className="flex items-center justify-between mt-3">
                <div className="flex flex-wrap gap-1.5">
                  {g.tags.slice(0, 2).map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-soft shrink-0">
                  <Users size={12} />
                  {g.members.length}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {showCreate && <CreateGroupForm onClose={() => setShowCreate(false)} />}
    </div>
  )
}
