import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter } from '@/access'
import { ADMIN_GROUPS } from '@/adminGroups'
import { preventDeleteIfReferenced } from '@/hooks/preventDeleteIfReferenced'

// Bülten PDF'leri ve docx öneri dosyaları
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: {
    group: ADMIN_GROUPS.media,
    useAsTitle: 'title',
    defaultColumns: ['title', 'filename', 'mimeType', 'updatedAt'],
  },
  access: {
    // Media ile aynı: okuma herkese açık, değişiklikler iki role açık
    read: () => true,
    create: isAdminOrCopywriter,
    update: isAdminOrCopywriter,
    delete: isAdminOrCopywriter,
  },
  hooks: {
    // Bir yazıya bağlı belge silinemez
    beforeDelete: [preventDeleteIfReferenced([{ collection: 'articles', field: 'document' }])],
  },
  upload: {
    // Yalnızca PDF ve docx. Payload türü dosya içeriğinden de doğrular,
    // uzantıyı değiştirmek yeterli olmaz. Boyut sınırı payload.config.ts'teki upload.limits'te.
    mimeTypes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
  fields: [
    {
      name: 'title',
      label: 'Title',
      type: 'text',
      required: true,
    },
  ],
}
