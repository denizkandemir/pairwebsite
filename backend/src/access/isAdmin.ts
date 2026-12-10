import type { Access } from 'payload'

import { hasRole } from './roles'

// Koleksiyon seviyesi: yalnızca admin rolündeki kullanıcılar.
export const isAdmin: Access = ({ req: { user } }) => hasRole(user, 'admin')
