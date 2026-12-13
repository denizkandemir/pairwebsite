import type { Access } from 'payload'

import { hasRole } from './roles'

// Taslak akışı olan koleksiyonlar için okuma: admin ve copywriter tüm kayıtları
// (taslaklar dahil) görür; diğer herkes yalnızca yayınlanmış kayıtları.
export const isAdminOrCopywriterOrPublished: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin', 'copywriter')) return true

  return {
    _status: {
      equals: 'published',
    },
  }
}
