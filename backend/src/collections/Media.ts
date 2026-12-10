import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter } from '@/access'

// Tüm boyutlar WebP'ye çevrilir. Yalnızca genişlik verildiği için en-boy oranı korunur;
// orijinal görsel hedef genişlikten küçükse o boyut büyütülerek üretilmez.
const webp = { format: 'webp', options: { quality: 80 } } as const

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Görsel', plural: 'Görseller' },
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: {
    // Görseller sitede herkese açık gösterilir
    read: () => true,
    create: isAdminOrCopywriter,
    update: isAdminOrCopywriter,
    delete: isAdminOrCopywriter,
  },
  upload: {
    // Yalnızca görseller. Boyut sınırı payload.config.ts'teki upload.limits'te.
    mimeTypes: ['image/*'],
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: webp },
      { name: 'card', width: 800, formatOptions: webp },
      { name: 'cover', width: 1600, formatOptions: webp },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Alternatif metin',
      type: 'text',
      required: true,
      admin: {
        description: 'Görseli göremeyenler için kısa açıklama (erişilebilirlik ve SEO).',
      },
    },
    {
      name: 'caption',
      label: 'Alt yazı',
      type: 'text',
    },
  ],
}
