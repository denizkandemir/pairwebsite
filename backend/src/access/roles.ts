import type { PayloadRequest } from 'payload'

// Sistemdeki roller. Users koleksiyonundaki select alanı da bu listeyi kullanır.
export const ROLES = ['admin', 'copywriter'] as const
export type Role = (typeof ROLES)[number]

// İstekteki kullanıcının rolünü güvenli şekilde döndürür (giriş yoksa undefined).
export const getRole = (user: PayloadRequest['user']): Role | undefined =>
  user?.collection === 'users' ? (user.roles ?? undefined) : undefined

export const hasRole = (user: PayloadRequest['user'], ...roles: Role[]): boolean => {
  const role = getRole(user)
  return role !== undefined && roles.includes(role)
}
