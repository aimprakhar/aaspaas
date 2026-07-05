import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { CATEGORIES, LANGUAGES } from '../data/mockUsers.js'
import { uploadImage } from '../lib/storage.js'
import { useApp } from '../context/AppContext.jsx'

const MAX_GALLERY = 4

export default function ProfileForm({ initial, onSubmit, submitLabel = 'Save' }) {
  const { currentUser } = useApp()
  const initialIsCustom = !!initial?.category && !CATEGORIES.includes(initial.category)
  const [category, setCategory] = useState(initial?.category || CATEGORIES[0])
  const [showCustomCategory, setShowCustomCategory] = useState(initialIsCustom)
  const [gender, setGender] = useState(initial?.gender || 'Male')
  const [bio, setBio] = useState(initial?.bio || '')
  const [dietCooked, setDietCooked] = useState(initial?.dietCooked || 'Veg')
  const [languages, setLanguages] = useState(initial?.languages || ['English'])
  const [price, setPrice] = useState(initial?.price || '')
  const [avatarPhoto, setAvatarPhoto] = useState(initial?.avatarPhoto || null)
  const [gallery, setGallery] = useState(initial?.gallery || [])
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [galleryBusy, setGalleryBusy] = useState(false)
  const avatarInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  const isCook = category === 'Cook'

  async function handleAvatarFile(e) {
    const file = e.target.files?.[0]
    if (!file || !currentUser) return
    setAvatarBusy(true)
    try {
      const url = await uploadImage(currentUser.id, file, 'avatars', { maxDim: 400, quality: 0.8 })
      setAvatarPhoto(url)
    } catch (err) {
      console.error('avatar upload failed', err)
    } finally {
      setAvatarBusy(false)
    }
  }

  async function handleGalleryFiles(e) {
    const files = Array.from(e.target.files || [])
    if (!currentUser) return
    const room = MAX_GALLERY - gallery.length
    const toAdd = files.slice(0, room)
    setGalleryBusy(true)
    for (const file of toAdd) {
      try {
        const url = await uploadImage(currentUser.id, file, 'gallery', { maxDim: 800, quality: 0.75 })
        setGallery((prev) => [...prev, url])
      } catch (err) {
        console.error('gallery upload failed', err)
      }
    }
    setGalleryBusy(false)
    if (galleryInputRef.current) galleryInputRef.current.value = ''
  }

  function removeGalleryImage(idx) {
    setGallery((prev) => prev.filter((_, i) => i !== idx))
  }

  function toggleLanguage(lang) {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!category.trim()) return
    onSubmit({
      category,
      gender,
      bio: bio.trim(),
      dietCooked: isCook ? dietCooked : null,
      languages,
      price: price.trim() || 'Ask for rate',
      avatarPhoto,
      gallery,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => avatarInputRef.current?.click()}
          className="w-20 h-20 rounded-full overflow-hidden border-2 border-dashed border-line flex items-center justify-center shrink-0 text-xs text-ink-soft text-center hover:border-teal transition-colors"
        >
          {avatarBusy ? 'Uploading…' : avatarPhoto ? (
            <img src={avatarPhoto} alt="" className="w-full h-full object-cover" />
          ) : (
            'Add photo'
          )}
        </button>
        <div>
          <p className="text-xs font-mono uppercase tracking-wide text-ink-soft mb-1">
            Profile photo
          </p>
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="text-sm text-teal font-medium"
          >
            {avatarPhoto ? 'Change photo' : 'Upload a photo'}
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarFile}
            className="hidden"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Gallery — show what you do ({gallery.length}/{MAX_GALLERY})
        </label>
        <div className="flex flex-wrap gap-2">
          {gallery.map((src, i) => (
            <div key={i} className="relative w-20 h-20">
              <img src={src} alt="" className="w-full h-full object-cover rounded-card border border-line" />
              <button
                type="button"
                onClick={() => removeGalleryImage(i)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-ink/70 text-paper flex items-center justify-center"
              >
                <X size={11} />
              </button>
            </div>
          ))}
          {gallery.length < MAX_GALLERY && (
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={galleryBusy}
              className="w-20 h-20 rounded-card border-2 border-dashed border-line flex items-center justify-center text-xs text-ink-soft hover:border-teal transition-colors disabled:opacity-50"
            >
              {galleryBusy ? '…' : '+ Add'}
            </button>
          )}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleGalleryFiles}
            className="hidden"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          What do you offer?
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => {
                setCategory(c)
                setShowCustomCategory(false)
              }}
              className={`chip ${!showCustomCategory && category === c ? 'active' : ''}`}
            >
              {c}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setShowCustomCategory(true)
              if (CATEGORIES.includes(category)) setCategory('')
            }}
            className={`chip ${showCustomCategory ? 'active' : ''}`}
          >
            Other
          </button>
        </div>
        {showCustomCategory && (
          <input
            autoFocus
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Type your profession, e.g. Photographer"
            className="w-full mt-2 px-4 py-2.5 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
          />
        )}
      </div>

      <div>
        <label className="block text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Gender
        </label>
        <div className="flex flex-wrap gap-1.5">
          {['Male', 'Female'].map((g) => (
            <button
              type="button"
              key={g}
              onClick={() => setGender(g)}
              className={`chip ${gender === g ? 'active' : ''}`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {isCook && (
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
            Diet you cook
          </label>
          <div className="flex flex-wrap gap-1.5">
            {['Veg', 'Non-Veg', 'Both'].map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => setDietCooked(d)}
                className={`chip ${dietCooked === d ? 'active' : ''}`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Languages you speak
        </label>
        <div className="flex flex-wrap gap-1.5">
          {LANGUAGES.map((l) => (
            <button
              type="button"
              key={l}
              onClick={() => toggleLanguage(l)}
              className={`chip ${languages.includes(l) ? 'active' : ''}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Short bio
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          placeholder="Tell nearby people what makes you a good fit — experience, specialities, availability…"
          className="w-full px-4 py-3 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none resize-none"
        />
      </div>

      <div>
        <label className="block text-xs font-mono uppercase tracking-wide text-ink-soft mb-2">
          Rate
        </label>
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="e.g. ₹400/day"
          className="w-full px-4 py-3 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={!category.trim()}
        className="w-full px-4 py-3 rounded-card bg-teal text-paper font-medium disabled:opacity-40 hover:bg-teal-light transition-colors"
      >
        {submitLabel}
      </button>
    </form>
  )
}
