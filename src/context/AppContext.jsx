import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient.js'

const AppContext = createContext(null)

// Supabase Auth needs an email; we collect a phone number in the UI instead,
// so real accounts sign in with a synthetic email built from their phone.
// Passwords are never touched by our own code — Supabase Auth hashes and
// stores them securely, unlike the old prototype's toy obfuscation.
function phoneToEmail(phone) {
  const clean = String(phone).replace(/[^0-9+]/g, '')
  return `${clean}@aaspaas.local`
}

function fuzzLocation(lat, lng) {
  const jitter = () => (Math.random() - 0.5) * 0.01 // ~ +/- 500m
  return {
    lat: Math.round((lat + jitter()) * 1000) / 1000,
    lng: Math.round((lng + jitter()) * 1000) / 1000,
  }
}

// ---- row -> app-shape mappers (DB is snake_case, the app is camelCase) ----
function mapProfile(row) {
  if (!row) return null
  const initials = (row.name || '?')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  // Stable colour per person, derived from their id — no separate DB column needed.
  const palette = ['#0F4C4C', '#8C3B2E', '#C7842A', '#2E7D46', '#1B6B6B']
  let hash = 0
  for (const ch of row.id) hash = (hash * 31 + ch.charCodeAt(0)) % 997
  const color = palette[hash % palette.length]

  return {
    id: row.id,
    phone: row.phone,
    name: row.name,
    category: row.category,
    gender: row.gender,
    dietCooked: row.diet_cooked,
    languages: row.languages || [],
    bio: row.bio,
    price: row.price,
    rating: row.rating,
    verified: row.verified,
    avatarPhoto: row.avatar_photo,
    gallery: row.gallery || [],
    lat: row.lat,
    lng: row.lng,
    onboarded: row.onboarded,
    isAdmin: row.is_admin,
    isSeed: row.is_seed,
    initials,
    color,
  }
}

function mapPost(row) {
  return {
    id: row.id,
    authorId: row.author_id,
    groupId: row.group_id,
    text: row.text,
    image: row.image,
    createdAt: new Date(row.created_at).getTime(),
    likes: (row.post_likes || []).map((l) => l.user_id),
    comments: (row.post_comments || [])
      .map((c) => ({
        id: c.id,
        authorId: c.author_id,
        text: c.text,
        createdAt: new Date(c.created_at).getTime(),
      }))
      .sort((a, b) => a.createdAt - b.createdAt),
  }
}

function mapGroup(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    tags: row.tags || [],
    coverSeed: row.cover_seed,
    ownerId: row.owner_id,
    createdAt: new Date(row.created_at).getTime(),
    members: (row.group_members || []).map((m) => m.user_id),
    pending: (row.group_join_requests || []).map((r) => r.user_id),
    invited: (row.group_invites || []).map((i) => i.user_id),
  }
}

function mapRequest(row) {
  return {
    id: row.id,
    fromUserId: row.from_user_id,
    toUserId: row.to_user_id,
    message: row.message,
    status: row.status,
    createdAt: new Date(row.created_at).getTime(),
  }
}

function mapConversation(row) {
  return {
    key: row.id,
    participantIds: [row.participant_a, row.participant_b],
    messages: (row.messages || [])
      .map((m) => ({ id: m.id, senderId: m.sender_id, text: m.text, createdAt: new Date(m.created_at).getTime() }))
      .sort((a, b) => a.createdAt - b.createdAt),
  }
}

function mapBanner(row) {
  return { id: row.id, title: row.title, subtitle: row.subtitle, color: row.color, active: row.active }
}

const POSTS_SELECT = '*, post_likes(user_id), post_comments(*)'
const GROUPS_SELECT = '*, group_members(user_id), group_join_requests(user_id), group_invites(user_id)'
const CONVERSATIONS_SELECT = '*, messages(*)'

export function AppProvider({ children }) {
  const [currentUser, setCurrentUserState] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [users, setUsers] = useState([])
  const [posts, setPosts] = useState([])
  const [groups, setGroups] = useState([])
  const [requests, setRequests] = useState([])
  const [conversations, setConversations] = useState([])
  const [banners, setBanners] = useState([])
  const [savedPostIds, setSavedPostIds] = useState([])
  const [locationStatus, setLocationStatus] = useState('idle')
  const [authPrompt, setAuthPrompt] = useState({ open: false, message: '', returnTo: null })

  const watchIdRef = useRef(null)
  const lastLocationWriteRef = useRef(0)

  const isLoggedIn = !!currentUser?.onboarded

  // ---- fetchers ----
  const fetchProfiles = useCallback(async () => {
    const { data, error } = await supabase.from('profiles').select('*')
    if (error) {
      console.error('fetchProfiles', error)
      return
    }
    setUsers(data.map(mapProfile))
  }, [])

  const fetchPosts = useCallback(async () => {
    const { data, error } = await supabase.from('posts').select(POSTS_SELECT).order('created_at', { ascending: false })
    if (error) {
      console.error('fetchPosts', error)
      return
    }
    setPosts(data.map(mapPost))
  }, [])

  const fetchGroups = useCallback(async () => {
    const { data, error } = await supabase.from('groups').select(GROUPS_SELECT).order('created_at', { ascending: false })
    if (error) {
      console.error('fetchGroups', error)
      return
    }
    setGroups(data.map(mapGroup))
  }, [])

  const fetchBanners = useCallback(async () => {
    const { data, error } = await supabase.from('banners').select('*').order('created_at', { ascending: false })
    if (error) {
      console.error('fetchBanners', error)
      return
    }
    setBanners(data.map(mapBanner))
  }, [])

  const fetchRequests = useCallback(async () => {
    const { data, error } = await supabase
      .from('callback_requests')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      console.error('fetchRequests', error)
      return
    }
    setRequests(data.map(mapRequest))
  }, [])

  const fetchConversations = useCallback(async () => {
    const { data, error } = await supabase.from('conversations').select(CONVERSATIONS_SELECT)
    if (error) {
      console.error('fetchConversations', error)
      return
    }
    setConversations(data.map(mapConversation))
  }, [])

  const fetchSavedPostIds = useCallback(async (userId) => {
    if (!userId) {
      setSavedPostIds([])
      return
    }
    const { data, error } = await supabase.from('post_saves').select('post_id').eq('user_id', userId)
    if (error) {
      console.error('fetchSavedPostIds', error)
      return
    }
    setSavedPostIds(data.map((r) => r.post_id))
  }, [])

  const fetchOwnProfile = useCallback(async (userId) => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (error) {
      console.error('fetchOwnProfile', error)
      return null
    }
    return mapProfile(data)
  }, [])

  // Public data is fetched regardless of auth state, so guests see a full
  // directory/feed/groups/banners without logging in.
  useEffect(() => {
    fetchProfiles()
    fetchPosts()
    fetchGroups()
    fetchBanners()
  }, [fetchProfiles, fetchPosts, fetchGroups, fetchBanners])

  // Auth session wiring: restores an existing session on load, and reacts to
  // sign-in/sign-out from anywhere in the app.
  useEffect(() => {
    let cancelled = false

    supabase.auth.getSession().then(async ({ data }) => {
      const userId = data.session?.user?.id
      if (userId) {
        const profile = await fetchOwnProfile(userId)
        if (!cancelled) setCurrentUserState(profile)
      }
      if (!cancelled) setAuthReady(true)
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const userId = session?.user?.id
      if (userId) {
        const profile = await fetchOwnProfile(userId)
        setCurrentUserState(profile)
      } else {
        setCurrentUserState(null)
      }
    })

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [fetchOwnProfile])

  // Load this person's private data once we know who they are, and clear it
  // on logout.
  useEffect(() => {
    if (currentUser) {
      fetchRequests()
      fetchConversations()
      fetchSavedPostIds(currentUser.id)
    } else {
      setRequests([])
      setConversations([])
      setSavedPostIds([])
    }
  }, [currentUser?.id, fetchRequests, fetchConversations, fetchSavedPostIds])

  // Realtime: new messages in any of the current person's conversations.
  // RLS means this subscription only ever receives rows they're allowed to see.
  useEffect(() => {
    if (!currentUser) return
    const channel = supabase
      .channel('messages-' + currentUser.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        fetchConversations()
      })
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser?.id, fetchConversations])

  function setCurrentUser(updater) {
    setCurrentUserState((prev) => (typeof updater === 'function' ? updater(prev) : updater))
  }

  // ---- auth ----
  async function signup({ name, phone, password }) {
    const { data, error } = await supabase.auth.signUp({
      email: phoneToEmail(phone),
      password,
      options: { data: { name, phone: phone.replace(/\s+/g, '') } },
    })
    if (error) {
      if (error.message?.toLowerCase().includes('already registered')) {
        return { error: 'An account with that phone number already exists. Try logging in instead.' }
      }
      return { error: error.message }
    }
    if (data.user) {
      const profile = await fetchOwnProfile(data.user.id)
      setCurrentUserState(profile)
    }
    return { success: true }
  }

  async function loginWithCredentials({ phone, password }) {
    const { error } = await supabase.auth.signInWithPassword({ email: phoneToEmail(phone), password })
    if (error) {
      return { error: 'Incorrect phone number or password.' }
    }
    return { success: true }
  }

  // Admin access is just a flag on a normal account (profiles.is_admin),
  // checked after a completely normal sign-in — not a separate hardcoded
  // credential system. If the account isn't flagged, we sign back out.
  async function loginAdmin(phone, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: phoneToEmail(phone), password })
    if (error) {
      return { error: 'Incorrect phone number or password.' }
    }
    const profile = await fetchOwnProfile(data.user.id)
    if (!profile?.isAdmin) {
      await supabase.auth.signOut()
      return { error: 'This account does not have admin access.' }
    }
    setCurrentUserState(profile)
    return { success: true }
  }

  function stopLocationTracking() {
    if (watchIdRef.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
  }

  async function logout() {
    stopLocationTracking()
    await supabase.auth.signOut()
    setCurrentUserState(null)
  }
  const logoutAdmin = logout

  async function updateProfile(patch) {
    if (!currentUser) return
    const dbPatch = {}
    if ('category' in patch) dbPatch.category = patch.category
    if ('gender' in patch) dbPatch.gender = patch.gender
    if ('dietCooked' in patch) dbPatch.diet_cooked = patch.dietCooked
    if ('languages' in patch) dbPatch.languages = patch.languages
    if ('bio' in patch) dbPatch.bio = patch.bio
    if ('price' in patch) dbPatch.price = patch.price
    if ('avatarPhoto' in patch) dbPatch.avatar_photo = patch.avatarPhoto
    if ('gallery' in patch) dbPatch.gallery = patch.gallery
    if ('lat' in patch) dbPatch.lat = patch.lat
    if ('lng' in patch) dbPatch.lng = patch.lng
    if ('onboarded' in patch) dbPatch.onboarded = patch.onboarded

    const { error } = await supabase.from('profiles').update(dbPatch).eq('id', currentUser.id)
    if (error) {
      console.error('updateProfile', error)
      return { error: error.message }
    }
    const profile = await fetchOwnProfile(currentUser.id)
    setCurrentUserState(profile)
    fetchProfiles()
    return { success: true }
  }

  async function completeOnboarding(profile) {
    await updateProfile({ ...profile, onboarded: true })
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationStatus('denied')
      return
    }
    setLocationStatus('pending')
    stopLocationTracking()
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { lat, lng } = fuzzLocation(pos.coords.latitude, pos.coords.longitude)
        setLocationStatus('granted')
        const now = Date.now()
        if (now - lastLocationWriteRef.current < 10000) return // throttle DB writes
        lastLocationWriteRef.current = now
        updateProfile({ lat, lng })
      },
      () => {
        const { lat, lng } = fuzzLocation(17.385, 78.4867)
        setLocationStatus('denied')
        updateProfile({ lat, lng })
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
    )
  }

  useEffect(() => {
    if (currentUser?.lat != null && currentUser?.onboarded) requestLocation()
    return () => stopLocationTracking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady])

  // ---- guest gating ----
  function requireAuth(message, returnTo) {
    if (isLoggedIn) return true
    setAuthPrompt({ open: true, message, returnTo: returnTo || null })
    return false
  }
  function closeAuthPrompt() {
    setAuthPrompt({ open: false, message: '', returnTo: null })
  }

  // ---- callback requests ----
  async function sendRequest(toUser, message) {
    if (!currentUser) return
    const { error } = await supabase
      .from('callback_requests')
      .insert({ from_user_id: currentUser.id, to_user_id: toUser.id, message: message || '' })
    if (error) {
      console.error('sendRequest', error)
      return
    }
    await fetchRequests()
    return true
  }

  async function respondToRequest(requestId, status) {
    const { error } = await supabase.from('callback_requests').update({ status }).eq('id', requestId)
    if (error) console.error('respondToRequest', error)
    await fetchRequests()
  }

  // ---- posts ----
  async function addPost({ text, image, groupId = null }) {
    if (!currentUser) return
    const { error } = await supabase
      .from('posts')
      .insert({ author_id: currentUser.id, group_id: groupId, text, image: image || null })
    if (error) {
      console.error('addPost', error)
      return
    }
    await fetchPosts()
    return true
  }

  async function toggleLike(postId) {
    if (!currentUser) return
    const { error } = await supabase.rpc('toggle_post_like', { p_post_id: postId })
    if (error) console.error('toggleLike', error)
    await fetchPosts()
  }

  async function addComment(postId, text) {
    if (!currentUser || !text.trim()) return
    const { error } = await supabase
      .from('post_comments')
      .insert({ post_id: postId, author_id: currentUser.id, text: text.trim() })
    if (error) console.error('addComment', error)
    await fetchPosts()
  }

  async function toggleSave(postId) {
    if (!currentUser) return
    const { error } = await supabase.rpc('toggle_post_save', { p_post_id: postId })
    if (error) console.error('toggleSave', error)
    await fetchSavedPostIds(currentUser.id)
  }

  // ---- groups ----
  async function createGroup({ name, description, tags, coverSeed }) {
    if (!currentUser) return
    const { data, error } = await supabase
      .from('groups')
      .insert({ name, description, tags, cover_seed: coverSeed, owner_id: currentUser.id })
      .select()
      .single()
    if (error) {
      console.error('createGroup', error)
      return
    }
    await supabase.from('group_members').insert({ group_id: data.id, user_id: currentUser.id })
    await fetchGroups()
    return mapGroup({ ...data, group_members: [{ user_id: currentUser.id }], group_join_requests: [], group_invites: [] })
  }

  async function requestJoinGroup(groupId) {
    const { error } = await supabase.rpc('request_to_join_group', { p_group_id: groupId })
    if (error) console.error('requestJoinGroup', error)
    await fetchGroups()
  }

  async function respondToJoinRequest(groupId, userId, accept) {
    const { error } = await supabase.rpc('respond_to_join_request', {
      p_group_id: groupId,
      p_user_id: userId,
      p_accept: accept,
    })
    if (error) console.error('respondToJoinRequest', error)
    await fetchGroups()
  }

  async function inviteToGroup(groupId, userId) {
    const { error } = await supabase.rpc('invite_to_group', { p_group_id: groupId, p_user_id: userId })
    if (error) console.error('inviteToGroup', error)
    await fetchGroups()
  }

  async function respondToOwnInvite(groupId, accept) {
    const { error } = await supabase.rpc('respond_to_own_invite', { p_group_id: groupId, p_accept: accept })
    if (error) console.error('respondToOwnInvite', error)
    await fetchGroups()
  }

  // Demo-only convenience for seed profiles, which have no real login of
  // their own to accept/decline an invite themselves.
  async function simulateInviteResponse(groupId, userId, accept) {
    const { error } = await supabase.rpc('simulate_invite_response', {
      p_group_id: groupId,
      p_user_id: userId,
      p_accept: accept,
    })
    if (error) console.error('simulateInviteResponse', error)
    await fetchGroups()
  }

  async function leaveGroup(groupId) {
    if (!currentUser) return
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('user_id', currentUser.id)
    if (error) console.error('leaveGroup', error)
    await fetchGroups()
  }

  // ---- chat ----
  function getConversation(otherUserId) {
    if (!currentUser) return null
    return (
      conversations.find(
        (c) => c.participantIds.includes(currentUser.id) && c.participantIds.includes(otherUserId)
      ) || null
    )
  }

  async function sendMessage(otherUser, text) {
    if (!currentUser || !text.trim()) return
    const { data: convId, error: convError } = await supabase.rpc('get_or_create_conversation', {
      p_other_user: otherUser.id,
    })
    if (convError) {
      console.error('get_or_create_conversation', convError)
      return
    }
    const { error } = await supabase
      .from('messages')
      .insert({ conversation_id: convId, sender_id: currentUser.id, text: text.trim() })
    if (error) console.error('sendMessage', error)
    await fetchConversations()
  }

  // ---- admin: banners ----
  async function addBanner(banner) {
    const { error } = await supabase
      .from('banners')
      .insert({ title: banner.title, subtitle: banner.subtitle, color: banner.color, active: true })
    if (error) console.error('addBanner', error)
    await fetchBanners()
  }
  async function toggleBanner(bannerId) {
    const current = banners.find((b) => b.id === bannerId)
    const { error } = await supabase.from('banners').update({ active: !current?.active }).eq('id', bannerId)
    if (error) console.error('toggleBanner', error)
    await fetchBanners()
  }
  async function deleteBanner(bannerId) {
    const { error } = await supabase.from('banners').delete().eq('id', bannerId)
    if (error) console.error('deleteBanner', error)
    await fetchBanners()
  }

  function getUserById(id) {
    if (currentUser && id === currentUser.id) return currentUser
    return users.find((u) => u.id === id) || null
  }

  const value = {
    currentUser,
    setCurrentUser,
    isLoggedIn,
    signup,
    loginWithCredentials,
    logout,
    updateProfile,
    locationStatus,
    requestLocation,
    completeOnboarding,
    users,
    getUserById,
    requests,
    sendRequest,
    respondToRequest,
    posts,
    addPost,
    toggleLike,
    addComment,
    toggleSave,
    savedPostIds,
    groups,
    createGroup,
    requestJoinGroup,
    respondToJoinRequest,
    inviteToGroup,
    simulateInviteResponse,
    respondToOwnInvite,
    leaveGroup,
    conversations,
    getConversation,
    sendMessage,
    banners,
    addBanner,
    toggleBanner,
    deleteBanner,
    authPrompt,
    requireAuth,
    closeAuthPrompt,
    loginAdmin,
    logoutAdmin,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
