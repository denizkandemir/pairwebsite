import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter } from '@/access'
import { ADMIN_GROUPS } from '@/adminGroups'
import { slug } from '@/fields/slug'
import { preventDeleteIfReferenced } from '@/hooks/preventDeleteIfReferenced'

// Bülten yazılarının kategorileri (örn. "AI", "Research Tools")
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  admin: {
    group: ADMIN_GROUPS.content,
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'updatedAt'],
  },
  defaultSort: 'name',
  access: {
    // Kategoriler sitede herkese açık gösterilir
    read: () => true,
    create: isAdminOrCopywriter,
    update: isAdminOrCopywriter,
    delete: isAdminOrCopywriter,
  },
  hooks: {
    // Yazısı olan kategori silinemez
    beforeDelete: [preventDeleteIfReferenced([{ collection: 'articles', field: 'category' }])],
  },
  fields: [
    {
      name: 'name',
      label: 'Name',
      type: 'text',
      required: true,
      unique: true,
    },
    // Addan ilk kayıtta otomatik üretilir, sonra sabit kalır; kenar çubuğundan elle düzeltilebilir.
    slug('name'),
  ],
}
