import { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from 'recharts'
import { Plus, Trash2, Eye, EyeOff, Lock, LogOut, ChevronDown, ChevronRight } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const CHART_COLORS = ['#0F4C4C', '#E8A33D', '#8C3B2E', '#2E7D46', '#1B6B6B', '#C7842A']
const TABS = ['Overview', 'People', 'Posts', 'Groups', 'Requests', 'Messages']

function StatCard({ label, value }) {
  return (
    <div className="bg-card border border-line rounded-card p-4">
      <p className="text-xs font-mono uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="font-display font-semibold text-2xl text-ink mt-1">{value}</p>
    </div>
  )
}

function ChartCard({ title, children, height = 220 }) {
  return (
    <div className="bg-card border border-line rounded-card p-4">
      <p className="font-display font-semibold text-sm text-ink mb-3">{title}</p>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
    </div>
  )
}

function Th({ children }) {
  return (
    <th className="text-left text-xs font-mono uppercase tracking-wide text-ink-soft px-3 py-2 whitespace-nowrap">
      {children}
    </th>
  )
}
function Td({ children, className = '' }) {
  return <td className={`px-3 py-2 text-sm text-ink align-top ${className}`}>{children}</td>
}

// ---- admin login gate ----
function AdminLoginGate() {
  const { loginAdmin } = useApp()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const result = await loginAdmin(phone.trim(), password)
    setSubmitting(false)
    if (result?.error) setError(result.error)
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-5">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-card border border-line rounded-card p-6">
        <div className="w-11 h-11 rounded-full bg-teal/10 text-teal flex items-center justify-center mb-3">
          <Lock size={20} />
        </div>
        <h1 className="font-display font-semibold text-lg text-ink mb-1">Admin login</h1>
        <p className="text-sm text-ink-soft mb-5">
          Admin access is a flag on a real account, not a separate credential
          system — sign in the same way, with the account you've had flagged
          as admin.
        </p>
        <div className="space-y-3">
          <input
            autoFocus
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            className="w-full px-4 py-2.5 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-2.5 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
          />
          {error && <p className="text-sm text-nonveg">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2.5 rounded-card bg-teal text-paper font-medium hover:bg-teal-light transition-colors disabled:opacity-60"
          >
            {submitting ? 'Checking…' : 'Log in'}
          </button>
        </div>
        <p className="text-xs text-ink-soft mt-4 text-center leading-relaxed">
          See the README for how to flag your own account as admin in the
          database.
        </p>
      </form>
    </div>
  )
}

function AdminAccessDenied() {
  const { logout } = useApp()
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-5">
      <div className="w-full max-w-sm bg-card border border-line rounded-card p-6 text-center">
        <div className="w-11 h-11 rounded-full bg-nonveg/10 text-nonveg flex items-center justify-center mb-3 mx-auto">
          <Lock size={20} />
        </div>
        <h1 className="font-display font-semibold text-lg text-ink mb-1">No admin access</h1>
        <p className="text-sm text-ink-soft mb-5">
          You're logged in, but this account isn't flagged as an admin. Log
          out and sign in with an admin-flagged account instead.
        </p>
        <button
          onClick={logout}
          className="w-full px-4 py-2.5 rounded-card bg-teal text-paper font-medium hover:bg-teal-light transition-colors"
        >
          Log out
        </button>
      </div>
    </div>
  )
}

export default function Admin() {
  const {
    currentUser,
    users,
    posts,
    groups,
    requests,
    conversations,
    banners,
    addBanner,
    toggleBanner,
    deleteBanner,
    logoutAdmin,
    getUserById,
  } = useApp()

  const [tab, setTab] = useState('Overview')
  const [bTitle, setBTitle] = useState('')
  const [bSubtitle, setBSubtitle] = useState('')
  const [bColor, setBColor] = useState('#0F4C4C')
  const [expandedConvo, setExpandedConvo] = useState(null)

  // Real registered accounts vs the 14 seed/demo profiles — both now live in
  // the same `profiles` table, distinguished by is_seed.
  const registeredAccounts = useMemo(() => users.filter((u) => !u.isSeed), [users])
  const seedAccounts = useMemo(() => users.filter((u) => u.isSeed), [users])
  const onboardedRegistered = registeredAccounts.filter((a) => a.onboarded)
  const allUsers = useMemo(() => [...seedAccounts, ...onboardedRegistered], [seedAccounts, onboardedRegistered])

  const categoryData = useMemo(() => {
    const counts = {}
    allUsers.forEach((u) => {
      if (!u.category) return
      counts[u.category] = (counts[u.category] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [allUsers])

  const genderData = useMemo(() => {
    const male = allUsers.filter((u) => u.gender === 'Male').length
    const female = allUsers.filter((u) => u.gender === 'Female').length
    return [
      { name: 'Male', value: male },
      { name: 'Female', value: female },
    ]
  }, [allUsers])

  const requestStatusData = useMemo(() => {
    const pending = requests.filter((r) => r.status === 'pending').length
    const accepted = requests.filter((r) => r.status === 'accepted').length
    const declined = requests.filter((r) => r.status === 'declined').length
    return [
      { name: 'Pending', value: pending },
      { name: 'Accepted', value: accepted },
      { name: 'Declined', value: declined },
    ].filter((d) => d.value > 0)
  }, [requests])

  const postsOverTime = useMemo(() => {
    const days = 7
    const buckets = Array.from({ length: days }, (_, i) => {
      const dayStart = new Date()
      dayStart.setHours(0, 0, 0, 0)
      dayStart.setDate(dayStart.getDate() - (days - 1 - i))
      return { label: dayStart.toLocaleDateString(undefined, { weekday: 'short' }), start: dayStart.getTime() }
    })
    return buckets.map((b, i) => {
      const end = i < buckets.length - 1 ? buckets[i + 1].start : Date.now() + 1
      const count = posts.filter((p) => p.createdAt >= b.start && p.createdAt < end).length
      return { name: b.label, posts: count }
    })
  }, [posts])

  const groupSizeData = useMemo(
    () => groups.map((g) => ({ name: g.name.length > 14 ? g.name.slice(0, 14) + '…' : g.name, members: g.members.length })),
    [groups]
  )

  const totalMessages = conversations.reduce((sum, c) => sum + c.messages.length, 0)

  if (!currentUser) return <AdminLoginGate />
  if (!currentUser.isAdmin) return <AdminAccessDenied />

  function handleAddBanner(e) {
    e.preventDefault()
    if (!bTitle.trim()) return
    addBanner({ title: bTitle.trim(), subtitle: bSubtitle.trim(), color: bColor })
    setBTitle('')
    setBSubtitle('')
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-6">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <h1 className="font-display font-semibold text-2xl text-ink">Admin dashboard</h1>
          <p className="text-sm text-ink-soft mt-1">
            Full visibility into people, content, and activity — not just aggregate counts.
          </p>
        </div>
        <button
          onClick={logoutAdmin}
          className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-nonveg shrink-0"
        >
          <LogOut size={15} />
          Admin logout
        </button>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto my-5 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-2 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
              tab === t ? 'border-teal text-teal' : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <StatCard label="Total people" value={allUsers.length} />
            <StatCard label="Registered accounts" value={registeredAccounts.length} />
            <StatCard label="Posts" value={posts.length} />
            <StatCard label="Groups" value={groups.length} />
            <StatCard label="Callback requests" value={requests.length} />
            <StatCard label="Messages sent" value={totalMessages} />
            <StatCard label="Verified profiles" value={allUsers.filter((u) => u.verified).length} />
            <StatCard label="Active banners" value={banners.filter((b) => b.active).length} />
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <ChartCard title="People by category">
              <BarChart data={categoryData} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D9D4C4" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B564F' }} interval={0} angle={-25} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11, fill: '#4B564F' }} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="count" fill="#0F4C4C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartCard>

            <ChartCard title="Gender split">
              <PieChart>
                <Pie data={genderData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {genderData.map((entry, i) => (
                    <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" height={24} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ChartCard>

            <ChartCard title="Posts, last 7 days">
              <LineChart data={postsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D9D4C4" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B564F' }} />
                <YAxis tick={{ fontSize: 11, fill: '#4B564F' }} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line type="monotone" dataKey="posts" stroke="#C7842A" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ChartCard>

            <ChartCard title="Callback request status">
              {requestStatusData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-ink-soft">
                  No requests yet
                </div>
              ) : (
                <PieChart>
                  <Pie data={requestStatusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {requestStatusData.map((entry, i) => (
                      <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend verticalAlign="bottom" height={24} wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                </PieChart>
              )}
            </ChartCard>

            <ChartCard title="Group sizes" height={Math.max(180, groupSizeData.length * 46)}>
              <BarChart data={groupSizeData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D9D4C4" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#4B564F' }} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#4B564F' }} width={100} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="members" fill="#2E7D46" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartCard>
          </div>

          <div className="bg-card border border-line rounded-card p-5">
            <h2 className="font-display font-semibold text-ink mb-1">Banners</h2>
            <p className="text-sm text-ink-soft mb-4">
              Shown as a rotating carousel at the top of the home feed.
            </p>

            <form onSubmit={handleAddBanner} className="flex flex-col sm:flex-row gap-2 mb-4">
              <input
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="Title"
                className="flex-1 px-3 py-2 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none text-sm"
              />
              <input
                value={bSubtitle}
                onChange={(e) => setBSubtitle(e.target.value)}
                placeholder="Subtitle"
                className="flex-1 px-3 py-2 rounded-card border border-line bg-paper text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none text-sm"
              />
              <input
                type="color"
                value={bColor}
                onChange={(e) => setBColor(e.target.value)}
                className="w-11 h-10 rounded-card border border-line bg-paper cursor-pointer shrink-0"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-card bg-teal text-paper text-sm font-medium hover:bg-teal-light transition-colors shrink-0"
              >
                <Plus size={15} />
                Add
              </button>
            </form>

            <ul className="space-y-2">
              {banners.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 p-3 rounded-card border border-line">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{b.title}</p>
                      <p className="text-xs text-ink-soft truncate">{b.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => toggleBanner(b.id)} className="text-ink-soft hover:text-teal" title={b.active ? 'Deactivate' : 'Activate'}>
                      {b.active ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button onClick={() => deleteBanner(b.id)} className="text-ink-soft hover:text-nonveg" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {tab === 'People' && (
        <div className="bg-card border border-line rounded-card overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="border-b border-line">
              <tr>
                <Th>Type</Th>
                <Th>Name</Th>
                <Th>Phone</Th>
                <Th>Category</Th>
                <Th>Gender</Th>
                <Th>Diet</Th>
                <Th>Languages</Th>
                <Th>Rating</Th>
                <Th>Verified</Th>
                <Th>Rate</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {registeredAccounts.map((u) => (
                <tr key={u.id}>
                  <Td>
                    <span className="chip active">Registered</span>
                  </Td>
                  <Td>{u.name}</Td>
                  <Td className="font-mono">{u.phone}</Td>
                  <Td>{u.category || '—'}</Td>
                  <Td>{u.gender || '—'}</Td>
                  <Td>{u.dietCooked || '—'}</Td>
                  <Td>{(u.languages || []).join(', ') || '—'}</Td>
                  <Td>{u.rating ?? '—'}</Td>
                  <Td>{u.verified ? 'Yes' : 'No'}</Td>
                  <Td>{u.price || '—'}</Td>
                  <Td>{u.onboarded ? 'Active' : 'Signed up only'}</Td>
                </tr>
              ))}
              {seedAccounts.map((u) => (
                <tr key={u.id}>
                  <Td>
                    <span className="chip">Seed</span>
                  </Td>
                  <Td>{u.name}</Td>
                  <Td className="font-mono text-ink-soft">—</Td>
                  <Td>{u.category}</Td>
                  <Td>{u.gender}</Td>
                  <Td>{u.dietCooked || '—'}</Td>
                  <Td>{u.languages.join(', ')}</Td>
                  <Td>{u.rating}</Td>
                  <Td>{u.verified ? 'Yes' : 'No'}</Td>
                  <Td>{u.price}</Td>
                  <Td>Active</Td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-ink-soft p-3">
            Passwords aren't stored in this table at all — Supabase Auth
            handles them separately with real hashing, and never exposes
            them, including to this dashboard.
          </p>
        </div>
      )}

      {tab === 'Posts' && (
        <div className="bg-card border border-line rounded-card overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="border-b border-line">
              <tr>
                <Th>Author</Th>
                <Th>Text</Th>
                <Th>Photo</Th>
                <Th>Group</Th>
                <Th>Likes</Th>
                <Th>Posted</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((p) => {
                const author = getUserById(p.authorId)
                const group = p.groupId ? groups.find((g) => g.id === p.groupId) : null
                return (
                  <tr key={p.id}>
                    <Td>{author?.name || 'Unknown'}</Td>
                    <Td className="max-w-xs">{p.text || <span className="text-ink-soft">—</span>}</Td>
                    <Td>{p.image ? 'Yes' : 'No'}</Td>
                    <Td>{group?.name || '—'}</Td>
                    <Td>{p.likes.length}</Td>
                    <Td className="font-mono text-xs">{new Date(p.createdAt).toLocaleString()}</Td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Groups' && (
        <div className="space-y-3">
          {groups.map((g) => (
            <div key={g.id} className="bg-card border border-line rounded-card p-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="font-display font-semibold text-ink">{g.name}</p>
                  <p className="text-xs text-ink-soft font-mono">
                    owner: {getUserById(g.ownerId)?.name || 'Unknown'} · created {new Date(g.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {g.tags.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-sm text-ink mt-2">{g.description}</p>
              <div className="grid sm:grid-cols-3 gap-3 mt-3 text-sm">
                <div>
                  <p className="text-xs font-mono uppercase text-ink-soft mb-1">
                    Members ({g.members.length})
                  </p>
                  <p className="text-ink">
                    {g.members.map((id) => getUserById(id)?.name).filter(Boolean).join(', ')}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-mono uppercase text-ink-soft mb-1">
                    Pending ({g.pending.length})
                  </p>
                  <p className="text-ink">
                    {g.pending.map((id) => getUserById(id)?.name).filter(Boolean).join(', ') || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-mono uppercase text-ink-soft mb-1">
                    Invited ({g.invited.length})
                  </p>
                  <p className="text-ink">
                    {g.invited.map((id) => getUserById(id)?.name).filter(Boolean).join(', ') || '—'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Requests' && (
        <div className="bg-card border border-line rounded-card overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="border-b border-line">
              <tr>
                <Th>From</Th>
                <Th>To</Th>
                <Th>Message</Th>
                <Th>Status</Th>
                <Th>Sent</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {requests.map((r) => (
                <tr key={r.id}>
                  <Td>{r.fromName}</Td>
                  <Td>{r.toName}</Td>
                  <Td className="max-w-xs">{r.message || <span className="text-ink-soft">—</span>}</Td>
                  <Td className="capitalize">{r.status}</Td>
                  <Td className="font-mono text-xs">{new Date(r.createdAt).toLocaleString()}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Messages' && (
        <div className="space-y-2">
          {conversations.length === 0 && (
            <p className="text-sm text-ink-soft text-center py-8">No conversations yet.</p>
          )}
          {conversations.map((c) => {
            const [idA, idB] = c.participantIds
            const nameA = c.participantNames?.[idA] || getUserById(idA)?.name || 'Unknown'
            const nameB = c.participantNames?.[idB] || getUserById(idB)?.name || 'Unknown'
            const last = c.messages[c.messages.length - 1]
            const isOpen = expandedConvo === c.key
            return (
              <div key={c.key} className="bg-card border border-line rounded-card overflow-hidden">
                <button
                  onClick={() => setExpandedConvo(isOpen ? null : c.key)}
                  className="w-full flex items-center justify-between gap-3 p-4 text-left"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">
                      {nameA} ↔ {nameB}
                    </p>
                    <p className="text-xs text-ink-soft truncate">
                      {c.messages.length} messages · last: {last?.text}
                    </p>
                  </div>
                  {isOpen ? <ChevronDown size={16} className="shrink-0" /> : <ChevronRight size={16} className="shrink-0" />}
                </button>
                {isOpen && (
                  <div className="border-t border-line p-4 space-y-2">
                    {c.messages.map((m) => (
                      <div key={m.id} className="text-sm">
                        <span className="font-medium text-ink">
                          {c.participantNames?.[m.senderId] || getUserById(m.senderId)?.name}:
                        </span>{' '}
                        <span className="text-ink-soft">{m.text}</span>
                        <span className="text-xs font-mono text-ink-soft ml-2">
                          {new Date(m.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
