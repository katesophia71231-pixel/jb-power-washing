import { Navigate, Outlet } from 'react-router-dom'
import { hasPermission } from '../utils/permissions.js'

export default function RequirePermission({ user, permission, children }) {
  if (!hasPermission(user?.role, permission, user?.permissions || [])) return <Navigate to="/access-denied" replace />
  return children || <Outlet />
}
