import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { MapPin, ArrowRight, ShieldCheck } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function Login() {
  const { signup, loginWithCredentials, currentUser, requestLocation, locationStatus } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = location.state?.returnTo || null

  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const hasAccount = !!currentUser
  const hasLocation = currentUser?.lat != null

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (mode === 'signup') {
      if (!name.trim() || !phone.trim() || password.length < 4) {
        setError('Please fill in your name, phone number, and a password of at least 4 characters.')
        return
      }
      setSubmitting(true)
      const result = await signup({ name: name.trim(), phone: phone.trim(), password })
      setSubmitting(false)
      if (result?.error) setError(result.error)
    } else {
      if (!phone.trim() || !password) {
        setError('Enter your phone number and password.')
        return
      }
      setSubmitting(true)
      const result = await loginWithCredentials({ phone: phone.trim(), password })
      setSubmitting(false)
      if (result?.error) setError(result.error)
    }
  }

  function handleContinue() {
    if (currentUser.onboarded) navigate(returnTo || '/browse')
    else navigate('/onboarding', { state: { returnTo } })
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-teal text-paper font-display font-bold text-xl mb-4">
            आप
          </div>
          <h1 className="font-display font-semibold text-2xl text-ink">
            Find people, nearby
          </h1>
          <p className="text-ink-soft text-sm mt-1.5">
            Search for cooks, tutors, drivers and more — filtered by what
            matters to you, sorted by distance.
          </p>
        </div>

        {!hasAccount && (
          <div>
            <div className="inline-flex bg-card border border-line rounded-full p-1 mb-4 w-full">
              {[
                { key: 'login', label: 'Log in' },
                { key: 'signup', label: 'Sign up' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setMode(t.key)
                    setError('')
                  }}
                  className={`flex-1 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    mode === t.key ? 'bg-teal text-paper' : 'text-ink-soft'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'signup' && (
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
                />
              )}
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="w-full px-4 py-3 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-3 rounded-card border border-line bg-card text-ink placeholder:text-ink-soft/70 focus:border-teal outline-none"
              />

              {error && <p className="text-sm text-nonveg">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-card bg-teal text-paper font-medium hover:bg-teal-light transition-colors disabled:opacity-60"
              >
                {submitting ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
                <ArrowRight size={16} />
              </button>
            </form>

            <p className="text-xs text-ink-soft text-center pt-3 leading-relaxed">
              This is a real account, backed by a real database — your
              password is securely hashed and never stored in plain text.
              We never share your phone number with other people.
            </p>
          </div>
        )}

        {hasAccount && !hasLocation && (
          <div className="bg-card border border-line rounded-card p-5 text-center">
            <MapPin className="mx-auto text-marigold-dark mb-2" size={26} />
            <h2 className="font-display font-semibold text-ink mb-1">
              Hi {currentUser.name}, share your location
            </h2>
            <p className="text-sm text-ink-soft mb-3">
              We keep your position updated live in the background so
              distance and nearby results stay accurate as you move. Other
              people only ever see an approximate distance from them — never
              your exact coordinates or address.
            </p>
            <button
              onClick={requestLocation}
              className="w-full px-4 py-3 rounded-card bg-teal text-paper font-medium hover:bg-teal-light transition-colors disabled:opacity-60"
              disabled={locationStatus === 'pending'}
            >
              {locationStatus === 'pending' ? 'Requesting…' : 'Allow live location'}
            </button>
            <p className="inline-flex items-center gap-1.5 text-xs text-ink-soft justify-center mt-3">
              <ShieldCheck size={13} />
              You can decline — we'll fall back to a general Hyderabad area.
            </p>
          </div>
        )}

        {hasAccount && hasLocation && (
          <div className="bg-card border border-line rounded-card p-5 text-center">
            <h2 className="font-display font-semibold text-ink mb-1">
              Welcome back, {currentUser.name}
            </h2>
            <p className="text-sm text-ink-soft mb-4">
              {currentUser.onboarded
                ? 'Your profile is set up.'
                : 'Let’s finish setting up your profile so others can find you.'}
            </p>
            <button
              onClick={handleContinue}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-card bg-teal text-paper font-medium hover:bg-teal-light transition-colors"
            >
              {currentUser.onboarded ? 'Go to Browse' : 'Set up profile'}
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
