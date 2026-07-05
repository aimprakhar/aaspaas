import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, UserPlus, Check, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import PostComposer from '../components/PostComposer.jsx'
import PostCard from '../components/PostCard.jsx'

export default function GroupDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    groups,
    users,
    posts,
    currentUser,
    requireAuth,
    requestJoinGroup,
    respondToJoinRequest,
    inviteToGroup,
    respondToOwnInvite,
    simulateInviteResponse,
    leaveGroup,
    getUserById,
  } = useApp()
  const [showInvite, setShowInvite] = useState(false)

  const group = groups.find((g) => g.id === id)

  const groupPosts = useMemo(
    () => posts.filter((p) => p.groupId === id).sort((a, b) => b.createdAt - a.createdAt),
    [posts, id]
  )

  if (!group) {
    return (
      <div className="max-w-lg mx-auto px-5 py-10 text-center">
        <p className="text-ink-soft">That group doesn’t exist.</p>
        <Link to="/groups" className="text-teal underline underline-offset-2">
          Back to groups
        </Link>
      </div>
    )
  }

  const isMember = currentUser && group.members.includes(currentUser.id)
  const isOwner = currentUser && group.ownerId === currentUser.id
  const isPending = currentUser && group.pending.includes(currentUser.id)
  const isInvited = currentUser && group.invited.includes(currentUser.id)
  const invitable = users.filter(
    (u) => !group.members.includes(u.id) && !group.invited.includes(u.id)
  )

  function handleJoinClick() {
    if (!requireAuth('Log in to join this group.', `/groups/${group.id}`)) return
    requestJoinGroup(group.id)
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

      {isInvited && (
        <div className="flex items-center justify-between gap-3 bg-marigold/10 border border-marigold/40 rounded-card p-4 mb-5">
          <p className="text-sm text-ink">
            <span className="font-medium">{getUserById(group.ownerId)?.name || 'The owner'}</span> invited
            you to join this group.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => respondToOwnInvite(group.id, true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-veg/10 text-veg text-xs font-medium"
            >
              <Check size={12} />
              Accept
            </button>
            <button
              onClick={() => respondToOwnInvite(group.id, false)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-nonveg/10 text-nonveg text-xs font-medium"
            >
              <X size={12} />
              Decline
            </button>
          </div>
        </div>
      )}

      <div className="bg-card border border-line rounded-card overflow-hidden mb-5">
        <img
          src={`https://picsum.photos/seed/${group.coverSeed}/800/280`}
          alt=""
          className="w-full h-40 object-cover"
        />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display font-semibold text-xl text-ink">{group.name}</h1>
              <p className="text-sm text-ink-soft mt-1">
                Started by {getUserById(group.ownerId)?.name || 'Unknown'} · {group.members.length} members
              </p>
            </div>
            {isMember ? (
              !isOwner && (
                <button
                  onClick={() => leaveGroup(group.id)}
                  className="text-sm text-ink-soft hover:text-nonveg font-medium shrink-0"
                >
                  Leave
                </button>
              )
            ) : isPending ? (
              <span className="text-xs font-mono text-marigold-dark shrink-0">Request sent</span>
            ) : (
              <button
                onClick={handleJoinClick}
                className="px-4 py-2 rounded-card bg-teal text-paper text-sm font-medium hover:bg-teal-light transition-colors shrink-0"
              >
                Request to join
              </button>
            )}
          </div>

          <p className="text-ink mt-3 leading-relaxed">{group.description}</p>

          <div className="flex flex-wrap gap-1.5 mt-3">
            {group.tags.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-line">
            <div className="flex -space-x-2">
              {group.members.slice(0, 6).map((uid) => {
                const u = getUserById(uid)
                if (!u) return null
                return (
                  <Link
                    key={uid}
                    to={`/profile/${uid}`}
                    title={u.name}
                    className="w-8 h-8 rounded-full border-2 border-card overflow-hidden flex items-center justify-center text-paper text-[10px] font-display font-semibold hover:z-10 hover:ring-2 hover:ring-teal transition-all"
                    style={{ backgroundColor: u.color }}
                  >
                    {u.avatarPhoto ? (
                      <img src={u.avatarPhoto} alt="" className="w-full h-full object-cover" />
                    ) : (
                      u.initials
                    )}
                  </Link>
                )
              })}
            </div>
            {isOwner && (
              <button
                onClick={() => setShowInvite((s) => !s)}
                className="inline-flex items-center gap-1.5 text-sm text-teal font-medium"
              >
                <UserPlus size={15} />
                Invite people
              </button>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-line">
            <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
              Members ({group.members.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {group.members.map((uid) => {
                const u = getUserById(uid)
                if (!u) return null
                return (
                  <Link
                    key={uid}
                    to={`/profile/${uid}`}
                    className="inline-flex items-center gap-1.5 pl-1 pr-3 py-1 rounded-full border border-line hover:border-teal transition-colors"
                  >
                    <div
                      className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center text-paper text-[9px] font-display font-semibold shrink-0"
                      style={{ backgroundColor: u.color }}
                    >
                      {u.avatarPhoto ? (
                        <img src={u.avatarPhoto} alt="" className="w-full h-full object-cover" />
                      ) : (
                        u.initials
                      )}
                    </div>
                    <span className="text-xs text-ink">{u.name}</span>
                    {u.id === group.ownerId && (
                      <span className="text-[10px] font-mono text-marigold-dark">owner</span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>

          {isOwner && showInvite && (
            <div className="mt-3 pt-3 border-t border-line">
              <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
                Invite from nearby
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {invitable.slice(0, 12).map((u) => (
                  <button
                    key={u.id}
                    onClick={() => inviteToGroup(group.id, u.id)}
                    className="chip"
                  >
                    + {u.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isOwner && group.invited.length > 0 && (
            <div className="mt-3 pt-3 border-t border-line">
              <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
                Awaiting response
              </p>
              <ul className="space-y-2">
                {group.invited.map((uid) => {
                  const u = getUserById(uid)
                  if (!u) return null
                  return (
                    <li key={uid} className="flex items-center justify-between text-sm">
                      <Link to={`/profile/${uid}`} className="text-ink hover:text-teal">
                        {u.name}
                      </Link>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-ink-soft font-mono">simulate:</span>
                        <button
                          onClick={() => simulateInviteResponse(group.id, uid, true)}
                          className="text-veg text-xs font-medium"
                        >
                          accepted
                        </button>
                        <button
                          onClick={() => simulateInviteResponse(group.id, uid, false)}
                          className="text-nonveg text-xs font-medium"
                        >
                          declined
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {isOwner && group.pending.length > 0 && (
            <div className="mt-3 pt-3 border-t border-line">
              <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
                Join requests
              </p>
              <ul className="space-y-2">
                {group.pending.map((uid) => {
                  const u = getUserById(uid)
                  if (!u) return null
                  return (
                    <li key={uid} className="flex items-center justify-between text-sm">
                      <Link to={`/profile/${uid}`} className="text-ink hover:text-teal">
                        {u.name}
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => respondToJoinRequest(group.id, uid, true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-veg/10 text-veg text-xs font-medium"
                        >
                          <Check size={12} />
                          Accept
                        </button>
                        <button
                          onClick={() => respondToJoinRequest(group.id, uid, false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-nonveg/10 text-nonveg text-xs font-medium"
                        >
                          <X size={12} />
                          Decline
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      {isMember ? (
        <div className="mb-4">
          <PostComposer groupId={group.id} />
        </div>
      ) : (
        <div className="mb-4 text-center py-4 border border-dashed border-line rounded-card text-sm text-ink-soft">
          Join this group to post here.
        </div>
      )}

      <div className="space-y-4">
        {groupPosts.length === 0 ? (
          <p className="text-center text-sm text-ink-soft py-8">No posts yet in this group.</p>
        ) : (
          groupPosts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  )
}
