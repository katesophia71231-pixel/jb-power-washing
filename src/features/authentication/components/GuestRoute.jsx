import { Navigate, Outlet } from 'react-router-dom'

export default function GuestRoute({ isAuthenticated = false, children }) {
  if (isAuthenticated) return <Navigate to="/portal" replace />
  return children || <Outlet />
}
