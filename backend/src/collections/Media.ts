import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter } from '@/access'

// Tüm boyutlar WebP'ye çevrilir. Yalnızca genişlik verildiği için en-boy oranı korunur;
// orijinal görsel hedef genişlikten küçükse o boyut büyütülerek üretilmez.
const webp = { format: 'webp', options: { quality: 80 } } as const

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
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
    // Yalnızca raster görseller: JPEG, PNG, WebP, AVIF ve GIF. SVG bilinçli olarak
    // kabul edilmez (gömülü script içerebilir). Boyut sınırı payload.config.ts'teki upload.limits'te.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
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
      label: 'Alt text',
      type: 'text',
      required: true,
      admin: {
        description: 'Short description for people who cannot see the image (accessibility and SEO).',
      },
    },
    {
      name: 'caption',
      label: 'Caption',
      type: 'text',
    },
  ],
}
