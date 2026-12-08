import { ROLES } from "../../../constants/roles.js";
import { PERMISSIONS } from "../../../constants/permissions.js";

const rolePermissions = {
  [ROLES.OWNER]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: Object.values(PERMISSIONS).filter(
    (permission) => permission !== PERMISSIONS.MANAGE_SETTINGS,
  ),
  [ROLES.MANAGER]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.MANAGE_QUOTES,
    PERMISSIONS.MANAGE_BOOKINGS,
    PERMISSIONS.MANAGE_CUSTOMERS,
    PERMISSIONS.MANAGE_SERVICES,
    PERMISSIONS.MANAGE_STAFF,
  ],
  [ROLES.STAFF]: [PERMISSIONS.VIEW_DASHBOARD],
  [ROLES.CUSTOMER]: [],
};

export function hasPermission(roles, permission, overrides = []) {
  const assignedRoles = Array.isArray(roles) ? roles : roles ? [roles] : [];

  if (overrides.includes(permission)) {
    return true;
  }

  return assignedRoles.some((role) =>
    rolePermissions[role]?.includes(permission),
  );
}
