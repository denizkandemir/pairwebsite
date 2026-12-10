import type { Access } from 'payload'

import { hasRole } from './roles'

// Admin tüm kayıtlara erişir; diğer kullanıcılar yalnızca kendi kayıtlarına.
// Giriş yapılmamışsa erişim yok.
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, 'admin')) return true

  return {
    id: {
      equals: user.id,
    },
  }
}
