import { Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import ProfileForm from '../components/ProfileForm.jsx'

export default function Onboarding() {
  const { currentUser, completeOnboarding } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = location.state?.returnTo || null

  if (!currentUser) return <Navigate to="/login" replace />
  if (currentUser.lat == null) return <Navigate to="/login" replace />
  if (currentUser.onboarded) return <Navigate to={returnTo || '/browse'} replace />

  async function handleSubmit(profile) {
    await completeOnboarding(profile)
    navigate(returnTo || '/browse')
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-10">
      <h1 className="font-display font-semibold text-2xl text-ink mb-1">
        Set up your profile
      </h1>
      <p className="text-sm text-ink-soft mb-6">
        This is how nearby people will find and evaluate you.
      </p>
      <ProfileForm
        initial={{ name: currentUser.name }}
        onSubmit={handleSubmit}
        submitLabel="Finish setup"
      />
    </div>
  )
}
