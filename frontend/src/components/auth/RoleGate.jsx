import { useAuthStore } from '@/store/authStore'

/**
 * RoleGate component for conditional UI rendering.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to show if permitted
 * @param {string[]} props.allowedRoles - Roles that can see the content
 */
export const RoleGate = ({ children, allowedRoles }) => {
  const { user } = useAuthStore()

  if (!user || !allowedRoles.includes(user.role)) {
    return null
  }

  return children
}

export default RoleGate
