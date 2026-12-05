import { hasPermission } from '../utils/permissions.js'

export function usePermissions(user) {
  return {
    can: permission => hasPermission(user?.role, permission, user?.permissions || []),
    role: user?.role || null,
  }
}
