import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter } from '@/access'

// Bülten PDF'leri ve docx öneri dosyaları
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: {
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
