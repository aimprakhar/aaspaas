import { useMemo } from 'react'
import { useApp } from '../context/AppContext.jsx'
import PostCard from '../components/PostCard.jsx'

export default function Saved() {
  const { posts, savedPostIds } = useApp()

  const savedPosts = useMemo(() => {
    const ids = new Set(savedPostIds)
    return posts.filter((p) => ids.has(p.id)).sort((a, b) => b.createdAt - a.createdAt)
  }, [posts, savedPostIds])

  return (
    <div className="max-w-xl mx-auto px-5 py-6">
      <h1 className="font-display font-semibold text-2xl text-ink mb-1">Saved</h1>
      <p className="text-sm text-ink-soft mb-6">Posts you've bookmarked to find again later.</p>

      {savedPosts.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-line rounded-card">
          <p className="font-display font-semibold text-ink mb-1">Nothing saved yet</p>
          <p className="text-sm text-ink-soft">
            Tap "Save" on any post in the feed or a group to bookmark it here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {savedPosts.map((post) => (
            <PostCard key={post.id} post={post} showGroupTag />
          ))}
        </div>
      )}
    </div>
  )
}
