import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/features/auth/context/AuthContext'

export function ProtectedRoute() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }
  return <Outlet />
}
