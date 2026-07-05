import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Users, MapPin, MessageCircle, Share2, Bookmark, Check } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { formatDistance } from '../utils/geo.js'
import PostComments from './PostComments.jsx'

function timeAgo(ts) {
  const mins = Math.round((Date.now() - ts) / 60000)
  if (mins < 60) return `${mins}m`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h`
  return `${Math.round(hrs / 24)}d`
}

export default function PostCard({ post, showGroupTag = false, distanceKm = null }) {
  const { getUserById, currentUser, toggleLike, toggleSave, savedPostIds, requireAuth, groups } = useApp()
  const [showComments, setShowComments] = useState(false)
  const [justCopied, setJustCopied] = useState(false)
  const author = getUserById(post.authorId)
  if (!author) return null

  const liked = currentUser && post.likes.includes(currentUser.id)
  const saved = currentUser && savedPostIds.includes(post.id)
  const commentCount = (post.comments || []).length
  const group = showGroupTag && post.groupId ? groups.find((g) => g.id === post.groupId) : null

  function handleLike() {
    if (!requireAuth('Log in to like posts.')) return
    toggleLike(post.id)
  }

  function handleSave() {
    if (!requireAuth('Log in to save posts.')) return
    toggleSave(post.id)
  }

  async function handleShare() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#post-${post.id}`
    const shareText = `${author.name} on Aaspaas: ${post.text || 'check this out'}`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Aaspaas', text: shareText, url: shareUrl })
        return
      }
      await navigator.clipboard.writeText(shareUrl)
      setJustCopied(true)
      setTimeout(() => setJustCopied(false), 1800)
    } catch {
      // user cancelled the native share sheet, or clipboard was unavailable — no-op
    }
  }

  return (
    <article className="bg-card border border-line rounded-card p-4">
      <div className="flex items-center gap-3">
        <Link to={`/profile/${author.id}`}>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-paper font-display font-semibold text-xs shrink-0 overflow-hidden"
            style={{ backgroundColor: author.color }}
          >
            {author.avatarPhoto ? (
              <img src={author.avatarPhoto} alt="" className="w-full h-full object-cover" />
            ) : (
              author.initials
            )}
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link
              to={`/profile/${author.id}`}
              className="font-display font-semibold text-sm text-ink hover:text-teal truncate"
            >
              {author.name}
            </Link>
            {group && (
              <Link
                to={`/groups/${group.id}`}
                className="inline-flex items-center gap-1 text-xs text-marigold-dark font-medium"
              >
                <Users size={11} />
                {group.name}
              </Link>
            )}
          </div>
          <p className="text-xs text-ink-soft font-mono flex items-center gap-1.5">
            {timeAgo(post.createdAt)} ago
            {distanceKm != null && (
              <span className="inline-flex items-center gap-0.5 text-teal">
                <MapPin size={10} />
                {formatDistance(distanceKm)}
              </span>
            )}
          </p>
        </div>
      </div>

      {post.text && <p className="text-ink mt-3 leading-relaxed whitespace-pre-wrap">{post.text}</p>}

      {post.image && (
        <img
          src={post.image}
          alt=""
          className="mt-3 rounded-card w-full max-h-96 object-cover border border-line"
        />
      )}

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-line">
        <button
          onClick={handleLike}
          className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
            liked ? 'text-nonveg' : 'text-ink-soft hover:text-nonveg'
          }`}
        >
          <Heart size={16} className={liked ? 'fill-nonveg' : ''} />
          {post.likes.length}
        </button>

        <button
          onClick={() => setShowComments((s) => !s)}
          className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
            showComments ? 'text-teal' : 'text-ink-soft hover:text-teal'
          }`}
        >
          <MessageCircle size={16} />
          {commentCount}
        </button>

        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-teal transition-colors"
        >
          {justCopied ? <Check size={16} className="text-teal" /> : <Share2 size={16} />}
          {justCopied ? 'Copied' : 'Share'}
        </button>

        <button
          onClick={handleSave}
          className={`ml-auto inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
            saved ? 'text-marigold-dark' : 'text-ink-soft hover:text-marigold-dark'
          }`}
        >
          <Bookmark size={16} className={saved ? 'fill-marigold-dark' : ''} />
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>

      {showComments && <PostComments post={post} />}
    </article>
  )
}
