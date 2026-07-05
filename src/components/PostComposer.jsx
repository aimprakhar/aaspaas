import { useState, useRef } from 'react'
import { Image as ImageIcon, X, Send } from 'lucide-react'
import { uploadImage } from '../lib/storage.js'
import { useApp } from '../context/AppContext.jsx'

export default function PostComposer({ groupId = null, onPosted }) {
  const { currentUser, addPost, requireAuth } = useApp()
  const [text, setText] = useState('')
  const [image, setImage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [posting, setPosting] = useState(false)
  const fileRef = useRef(null)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file || !currentUser) return
    setBusy(true)
    try {
      const url = await uploadImage(currentUser.id, file, 'posts', { maxDim: 1000, quality: 0.75 })
      setImage(url)
    } catch (err) {
      console.error('post image upload failed', err)
    } finally {
      setBusy(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!requireAuth('Log in to post.')) return
    if (!text.trim() && !image) return
    setPosting(true)
    await addPost({ text: text.trim(), image, groupId })
    setPosting(false)
    setText('')
    setImage(null)
    if (fileRef.current) fileRef.current.value = ''
    onPosted?.()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-card border border-line rounded-card p-4"
    >
      <div className="flex gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-paper font-display font-semibold text-xs shrink-0 overflow-hidden"
          style={{ backgroundColor: currentUser?.color || '#0F4C4C' }}
        >
          {currentUser?.avatarPhoto ? (
            <img src={currentUser.avatarPhoto} alt="" className="w-full h-full object-cover" />
          ) : (
            currentUser?.initials || '?'
          )}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          placeholder={
            groupId ? 'Share something with the group…' : "What's on your mind?"
          }
          className="flex-1 px-3 py-2 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none resize-none"
        />
      </div>

      {image && (
        <div className="relative mt-3 ml-[52px] max-w-xs">
          <img src={image} alt="" className="rounded-card w-full object-cover" />
          <button
            type="button"
            onClick={() => setImage(null)}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-ink/60 text-paper flex items-center justify-center"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between mt-3 ml-[52px]">
        <label className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-teal cursor-pointer">
          <ImageIcon size={16} />
          {busy ? 'Uploading…' : 'Add photo'}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
            disabled={!currentUser}
          />
        </label>
        <button
          type="submit"
          disabled={(!text.trim() && !image) || posting}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-card bg-teal text-paper text-sm font-medium disabled:opacity-40 hover:bg-teal-light transition-colors"
        >
          <Send size={14} />
          {posting ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  )
}
