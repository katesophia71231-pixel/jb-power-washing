import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthProvider.jsx";

function getDefaultRoute(user) {
  return user?.roles?.includes("customer") &&
    !user?.roles?.some((role) =>
      ["owner", "admin", "manager", "staff"].includes(role),
    )
    ? "/portal"
    : "/dashboard";
}

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-card" role="status" aria-live="polite">
        Checking your session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (
    allowedRoles.length > 0 &&
    !user.roles?.some((role) => allowedRoles.includes(role))
  ) {
    return <Navigate to="/access-denied" replace />;
  }

  return children || <Outlet />;
}

export { getDefaultRoute };
