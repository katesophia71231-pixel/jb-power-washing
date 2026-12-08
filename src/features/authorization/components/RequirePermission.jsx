import { Navigate, Outlet } from "react-router-dom";
import { hasPermission } from "../utils/permissions.js";

export default function RequirePermission({ user, permission, children }) {
  const roles = user?.roles || (user?.role ? [user.role] : []);

  if (!hasPermission(roles, permission, user?.permissions || [])) {
    return <Navigate to="/access-denied" replace />;
  }

  return children || <Outlet />;
}
