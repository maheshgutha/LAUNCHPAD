import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import NewProject from './pages/NewProject'
import ProjectLive from './pages/ProjectLive'
import ProjectResults from './pages/ProjectResults'
import DebateRoom from './pages/DebateRoom'
import StressTest from './pages/StressTest'
import WhatIf from './pages/WhatIf'
import MyProjects from './pages/MyProjects'
import Profile from './pages/Profile'
import CoFounder from './pages/CoFounder'
import Feed from './pages/Feed'
import BattleArena from './pages/BattleArena'
import InvestorDash from './pages/investor/InvestorDash'
import Browse from './pages/investor/Browse'
import AdminDash from './pages/admin/AdminDash'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/feed" element={<Feed />} />
      <Route path="/battle" element={<BattleArena />} />

      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/new-project" element={<Protected><NewProject /></Protected>} />
      <Route path="/projects" element={<Protected><MyProjects /></Protected>} />
      <Route path="/projects/:id/live" element={<Protected><ProjectLive /></Protected>} />
      <Route path="/projects/:id/debate" element={<Protected><DebateRoom /></Protected>} />
      <Route path="/projects/:id/stress-test" element={<Protected><StressTest /></Protected>} />
      <Route path="/projects/:id/what-if" element={<Protected><WhatIf /></Protected>} />
      <Route path="/projects/:id" element={<Protected><ProjectResults /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/cofounder" element={<Protected><CoFounder /></Protected>} />

      <Route path="/investor" element={<Protected><InvestorDash /></Protected>} />
      <Route path="/investor/browse" element={<Protected><Browse /></Protected>} />

      <Route path="/admin" element={<Protected><AdminDash /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
