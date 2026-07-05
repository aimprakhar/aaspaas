import { useMemo, useState } from 'react'
import { Pencil } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import ProfileForm from '../components/ProfileForm.jsx'
import DietMark from '../components/DietMark.jsx'
import PostCard from '../components/PostCard.jsx'

export default function MyProfile() {
  const { currentUser, updateProfile, posts } = useApp()
  const [editing, setEditing] = useState(false)

  const myPosts = useMemo(
    () =>
      posts
        .filter((p) => p.authorId === currentUser?.id && !p.groupId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [posts, currentUser]
  )

  if (!currentUser?.onboarded) return null

  async function handleSave(profile) {
    await updateProfile(profile)
    setEditing(false)
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display font-semibold text-2xl text-ink">My profile</h1>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 text-sm text-teal font-medium"
          >
            <Pencil size={14} />
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <ProfileForm
          initial={currentUser}
          onSubmit={handleSave}
          submitLabel="Save changes"
        />
      ) : (
        <>
          <div className="bg-card border border-line rounded-card p-6">
            <div className="flex items-center gap-3">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-paper font-display font-semibold shrink-0 overflow-hidden"
                style={{ backgroundColor: currentUser.color }}
              >
                {currentUser.avatarPhoto ? (
                  <img
                    src={currentUser.avatarPhoto}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  currentUser.initials
                )}
              </div>
              <div>
                <p className="font-display font-semibold text-lg text-ink">
                  {currentUser.name}
                </p>
                <p className="text-sm text-ink-soft">
                  {currentUser.category} · {currentUser.gender}
                </p>
              </div>
            </div>

            {currentUser.bio && (
              <p className="text-ink mt-4 leading-relaxed">{currentUser.bio}</p>
            )}

            {currentUser.gallery?.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-4">
                {currentUser.gallery.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt=""
                    className="rounded-card w-full h-28 object-cover border border-line"
                  />
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-line">
              {currentUser.dietCooked && (
                <div>
                  <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-1.5">
                    Diet cooked
                  </p>
                  <DietMark diet={currentUser.dietCooked} />
                </div>
              )}
              <div>
                <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-1.5">
                  Rate
                </p>
                <p className="font-mono text-sm text-ink">{currentUser.price}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-1.5">
                  Speaks
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(currentUser.languages || []).map((l) => (
                    <span key={l} className="chip">
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {myPosts.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-3">
                Your posts
              </p>
              <div className="space-y-3">
                {myPosts.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
