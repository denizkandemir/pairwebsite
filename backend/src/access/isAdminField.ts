import type { FieldAccess } from 'payload'

import { hasRole } from './roles'

// Alan seviyesi: alan erişimi yalnızca boolean döndürebilir (sorgu kısıtı desteklenmez).
export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user, 'admin')
