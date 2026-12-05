export function isAuthenticated(session) {
  return Boolean(session?.user?.id && session?.accessToken)
}
