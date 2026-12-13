import type { CollectionConfig } from 'payload'

import { hasRole, isAdmin, isAdminField, isAdminOrSelf, ROLES } from '@/access'
import { ADMIN_GROUPS } from '@/adminGroups'
import { assignFirstUserAdmin } from '@/hooks/assignFirstUserAdmin'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: ADMIN_GROUPS.administration,
    useAsTitle: 'email',
    defaultColumns: ['email', 'roles', 'updatedAt'],
  },
  auth: true,
  access: {
    // Panele giriş: iki rol de girebilir
    admin: ({ req: { user } }) => hasRole(user, 'admin', 'copywriter'),
    // Oluşturma ve silme yalnızca admin
    create: isAdmin,
    delete: isAdmin,
    // Okuma ve güncelleme: admin her kaydı, diğerleri yalnızca kendi kaydını
    read: isAdminOrSelf,
    update: isAdminOrSelf,
  },
  hooks: {
    beforeChange: [assignFirstUserAdmin],
  },
  fields: [
    // E-posta auth tarafından otomatik eklenir
    {
      name: 'roles',
      type: 'select',
      options: ROLES.map((role) => ({
        label: role === 'admin' ? 'Admin' : 'Copywriter',
        value: role,
      })),
      required: true,
      defaultValue: 'copywriter',
      // Rol JWT'ye yazılır; erişim kontrolü için veritabanı sorgusu gerekmez
      saveToJWT: true,
      access: {
        // Rolü yalnızca admin belirleyebilir/değiştirebilir.
        // Copywriter kendi kaydını güncelleyebilse de bu alan yok sayılır,
        // böylece kimse kendini admin yapamaz.
        create: isAdminField,
        update: isAdminField,
      },
    },
  ],
}
