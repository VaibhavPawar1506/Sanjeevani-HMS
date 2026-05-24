import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export const ProtectedRoute = ({ children, requiredRoles = null }) => {
  const { user, token } = useAuthStore()

  // Not authenticated
  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  // Check role if specified
  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}

export const PublicRoute = ({ children }) => {
  const { token, user } = useAuthStore()

  // Already authenticated, redirect to dashboard
  if (token && user) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
