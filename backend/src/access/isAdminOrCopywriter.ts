import type { Access } from 'payload'

import { hasRole } from './roles'

// Koleksiyon seviyesi: admin veya copywriter rolündeki herhangi bir kullanıcı.
export const isAdminOrCopywriter: Access = ({ req: { user } }) =>
  hasRole(user, 'admin', 'copywriter')
