import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthProvider.jsx";
import { getDefaultRoute } from "./ProtectedRoute.jsx";

export default function GuestRoute({ children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="auth-card" role="status" aria-live="polite">
        Checking your session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={getDefaultRoute(user)} replace />;
  }

  return children || <Outlet />;
}
