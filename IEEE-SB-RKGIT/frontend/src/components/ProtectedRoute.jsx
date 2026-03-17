import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../state/AuthProvider.jsx'

export function ProtectedRoute({ children }) {
  const { loading, user } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950">
        <div className="container-page py-12">
          <div className="card p-6">Loading…</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  }

  return children
}

