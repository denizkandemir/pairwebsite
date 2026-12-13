import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter } from '@/access'

// Etkinlik konuşmacıları. Bir konuşmacı birden fazla etkinlikte kullanılabilir.
export const Speakers: CollectionConfig = {
  slug: 'speakers',
  labels: { singular: 'Speaker', plural: 'Speakers' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'title', 'affiliation', 'updatedAt'],
  },
  access: {
    // Konuşmacılar sitede herkese açık gösterilir
    read: () => true,
    create: isAdminOrCopywriter,
    update: isAdminOrCopywriter,
    delete: isAdminOrCopywriter,
  },
  fields: [
    {
      name: 'name',
      label: 'Full name',
      type: 'text',
      required: true,
      admin: {
        description: 'Including academic title, as it should appear on the site. E.g. "Dr. Emilia Kaczmarek".',
      },
    },
    {
      name: 'title',
      label: 'Position',
      type: 'text',
      admin: {
        description: 'E.g. "Assistant Professor of Ethics".',
      },
    },
    {
      // Frontend'deki eski veride "university" alanının karşılığı
      name: 'affiliation',
      label: 'Affiliation',
      type: 'text',
    },
    {
      name: 'bio',
      label: 'Bio',
      type: 'textarea',
    },
    {
      name: 'interests',
      label: 'Interests',
      type: 'text',
      hasMany: true,
      admin: {
        description: 'Type each interest and press Enter.',
      },
    },
    {
      name: 'photo',
      label: 'Photo',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
