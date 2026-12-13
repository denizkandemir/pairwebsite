import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter } from '@/access'
import { slug } from '@/fields/slug'

// Bülten yazılarının kategorileri (örn. "AI", "Research Tools")
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  admin: {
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
