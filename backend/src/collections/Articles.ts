import type { CollectionConfig } from 'payload'

import { isAdminOrCopywriter, isAdminOrCopywriterOrPublished } from '@/access'
import { ADMIN_GROUPS } from '@/adminGroups'
import { slug } from '@/fields/slug'
import { WARSAW_TIMEZONE } from '@/fields/warsawTimezone'
import { resetOtherFeaturedArticles } from '@/hooks/resetOtherFeaturedArticles'

// Bülten yazıları (araştırma özetleri, araç önerileri).
// Son güncellenme tarihi için ayrı alan yok: Payload'ın updatedAt alanı kullanılır.
export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Article', plural: 'Articles' },
  admin: {
    group: ADMIN_GROUPS.content,
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', 'isFeatured', '_status'],
  },
  // En yeni yazı en üstte
  defaultSort: '-publishedAt',
  versions: {
    drafts: true,
  },
  access: {
    // Events ile aynı: ziyaretçi yalnızca yayınlanmış yazıları görür; iki rol taslakları da görür.
    read: isAdminOrCopywriterOrPublished,
    create: isAdminOrCopywriter,
    update: isAdminOrCopywriter,
    delete: isAdminOrCopywriter,
  },
  hooks: {
    afterChange: [resetOtherFeaturedArticles],
  },
  fields: [
    {
      name: 'title',
      label: 'Title',
      type: 'text',
      required: true,
    },
    // Başlıktan ilk kayıtta otomatik üretilir, sonra sabit kalır (yayındaki adres bozulmasın).
    // Kenar çubuğundan elle düzeltilebilir. Benzersiz ve indeksli.
    slug('title'),
    {
      name: 'isFeatured',
      label: 'Featured article',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Only one article can be featured at a time. When this article is published as featured, the flag is removed from all others.',
      },
    },
    {
      name: 'category',
      label: 'Category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'publishedAt',
          label: 'Publish date',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString(),
          timezone: WARSAW_TIMEZONE,
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
          },
        },
        {
          name: 'readTimeMinutes',
          label: 'Read time (minutes)',
          type: 'number',
          required: true,
          min: 1,
          admin: {
            width: '50%',
            step: 1,
            description: 'Shown on the site as "X min read".',
          },
        },
      ],
    },
    {
      name: 'shortDescription',
      label: 'Short description',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'Summary shown on article cards. Max 300 characters.' },
    },
    {
      name: 'content',
      label: 'Content',
      type: 'richText',
      admin: { description: 'Main text on the article detail page.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'coverImage',
          label: 'Cover image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'document',
          label: 'Document (PDF or docx)',
          type: 'upload',
          relationTo: 'documents',
          admin: { width: '50%', description: 'Optional. Shown on the site as a download link.' },
        },
      ],
    },
    {
      name: 'authors',
      label: 'Authors',
      type: 'array',
      labels: { singular: 'Author', plural: 'Authors' },
      defaultValue: [{ name: 'PAIR Research Team' }],
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              label: 'Name',
              type: 'text',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'title',
              label: 'Position',
              type: 'text',
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
  ],
}
