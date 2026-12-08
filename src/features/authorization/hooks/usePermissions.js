import { hasPermission } from "../utils/permissions.js";

export function usePermissions(user) {
  const roles = user?.roles || (user?.role ? [user.role] : []);

  return {
    can: (permission) =>
      hasPermission(roles, permission, user?.permissions || []),
    role: roles[0] || null,
    roles,
  };
}
