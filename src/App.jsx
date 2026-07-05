import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import AuthPromptModal from './components/AuthPromptModal.jsx'
import Login from './pages/Login.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Home from './pages/Home.jsx'
import Browse from './pages/Browse.jsx'
import ProfileDetail from './pages/ProfileDetail.jsx'
import Groups from './pages/Groups.jsx'
import GroupDetail from './pages/GroupDetail.jsx'
import Chat from './pages/Chat.jsx'
import ChatThread from './pages/ChatThread.jsx'
import Requests from './pages/Requests.jsx'
import Saved from './pages/Saved.jsx'
import MyProfile from './pages/MyProfile.jsx'
import Admin from './pages/Admin.jsx'

// Gate for pages that are inherently personal (chat, requests, own profile) —
// public browsing pages (Home, Browse, Groups, ProfileDetail) stay open to
// guests and only gate individual actions via requireAuth().
function RequireLoggedIn({ children }) {
  const { isLoggedIn, currentUser } = useApp()
  if (!currentUser) return <Navigate to="/login" replace />
  if (!isLoggedIn) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const { isLoggedIn } = useApp()

  return (
    <div className="min-h-screen bg-paper font-body flex flex-col">
      <Navbar />
      <AuthPromptModal />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/login"
            element={isLoggedIn ? <Navigate to="/browse" replace /> : <Login />}
          />
          <Route path="/onboarding" element={<Onboarding />} />

          <Route path="/browse" element={<Browse />} />
          <Route path="/profile/:id" element={<ProfileDetail />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/groups/:id" element={<GroupDetail />} />
          <Route path="/admin" element={<Admin />} />

          <Route
            path="/chat"
            element={
              <RequireLoggedIn>
                <Chat />
              </RequireLoggedIn>
            }
          />
          <Route
            path="/chat/:userId"
            element={
              <RequireLoggedIn>
                <ChatThread />
              </RequireLoggedIn>
            }
          />
          <Route
            path="/requests"
            element={
              <RequireLoggedIn>
                <Requests />
              </RequireLoggedIn>
            }
          />
          <Route
            path="/saved"
            element={
              <RequireLoggedIn>
                <Saved />
              </RequireLoggedIn>
            }
          />
          <Route
            path="/my-profile"
            element={
              <RequireLoggedIn>
                <MyProfile />
              </RequireLoggedIn>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}
