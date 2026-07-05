import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut, LogIn, Navigation, Menu, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function Navbar() {
  const { currentUser, isLoggedIn, logout, requests, locationStatus } = useApp()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const receivedPending = requests.filter(
    (r) => r.toUserId === currentUser?.id && r.status === 'pending'
  ).length

  function handleLogout() {
    setMobileOpen(false)
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'bg-teal text-paper' : 'text-ink-soft hover:text-ink'
    }`

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center justify-between px-3.5 py-2.5 rounded-card text-sm font-medium transition-colors ${
      isActive ? 'bg-teal text-paper' : 'text-ink hover:bg-card'
    }`

  const navItems = [
    { to: '/', end: true, label: 'Home' },
    { to: '/browse', label: 'Browse' },
    { to: '/groups', label: 'Groups' },
    ...(isLoggedIn
      ? [
          { to: '/chat', label: 'Messages' },
          { to: '/requests', label: 'Requests', badge: receivedPending },
          { to: '/saved', label: 'Saved' },
          { to: '/my-profile', label: 'My profile' },
        ]
      : []),
    { to: '/admin', label: 'Admin' },
  ]

  return (
    <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur border-b border-line">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
        <NavLink to="/" className="flex items-center gap-2 shrink-0">
          <span className="font-display font-bold text-xl tracking-tight text-teal">
            आस<span className="text-marigold-dark">पास</span>
          </span>
          <span className="hidden sm:inline text-xs font-mono text-ink-soft border-l border-line pl-2 ml-1">
            aaspaas
          </span>
        </NavLink>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
              {!!item.badge && (
                <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-marigold text-ink text-[10px] font-mono">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {isLoggedIn && currentUser?.lat != null && (
            <span
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-mono text-ink-soft"
              title="Your approximate location is being used to sort results — never shown to others"
            >
              <span className="relative flex h-2 w-2">
                {locationStatus === 'granted' && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal opacity-60" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal" />
              </span>
              <Navigation size={12} />
              Live location on
            </span>
          )}

          <div className="hidden md:block">
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-nonveg transition-colors"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : (
              <NavLink
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-teal text-paper text-sm font-medium hover:bg-teal-light transition-colors"
              >
                <LogIn size={14} />
                Log in
              </NavLink>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden text-ink-soft hover:text-ink p-1"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-line bg-paper px-5 py-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass}
            >
              <span>{item.label}</span>
              {!!item.badge && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-marigold text-ink text-[10px] font-mono">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}

          <div className="mt-2 pt-3 border-t border-line">
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-card text-sm font-medium text-nonveg hover:bg-card transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-card bg-teal text-paper text-sm font-medium"
              >
                <LogIn size={16} />
                Log in
              </NavLink>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
