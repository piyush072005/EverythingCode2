import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'
import { AdminRoute } from './components/AdminRoute.jsx'
import { LandingPage } from './pages/LandingPage.jsx'
import { AuthPage } from './pages/AuthPage.jsx'
import { ProfilePage } from './pages/ProfilePage.jsx'
import { MemberAccountPage } from './pages/MemberAccountPage.jsx'
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <MemberAccountPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboardPage />
          </AdminRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
