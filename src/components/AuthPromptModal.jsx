import { useNavigate } from 'react-router-dom'
import { LogIn, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function AuthPromptModal() {
  const { authPrompt, closeAuthPrompt } = useApp()
  const navigate = useNavigate()

  if (!authPrompt.open) return null

  function handleLogin() {
    const returnTo = authPrompt.returnTo
    closeAuthPrompt()
    navigate('/login', { state: { returnTo } })
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center px-5"
      onClick={closeAuthPrompt}
    >
      <div
        className="bg-card border border-line rounded-card p-6 max-w-sm w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeAuthPrompt}
          className="absolute top-4 right-4 text-ink-soft hover:text-ink"
          aria-label="Close"
        >
          <X size={18} />
        </button>
        <div className="w-11 h-11 rounded-full bg-teal/10 text-teal flex items-center justify-center mb-3">
          <LogIn size={20} />
        </div>
        <h2 className="font-display font-semibold text-lg text-ink mb-1">
          Log in to continue
        </h2>
        <p className="text-sm text-ink-soft mb-5">
          {authPrompt.message || 'You need an account for that.'}
        </p>
        <button
          onClick={handleLogin}
          className="w-full px-4 py-2.5 rounded-card bg-teal text-paper font-medium hover:bg-teal-light transition-colors"
        >
          Log in
        </button>
      </div>
    </div>
  )
}
