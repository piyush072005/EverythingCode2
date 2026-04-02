import { Navigate } from 'react-router-dom'
import { useAuth } from '../state/AuthProvider.jsx'
import { ProtectedRoute } from './ProtectedRoute.jsx'

export function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth()

  return (
    <ProtectedRoute>
      {user && isAdmin ? children : <Navigate to="/profile" replace />}
    </ProtectedRoute>
  )
}

