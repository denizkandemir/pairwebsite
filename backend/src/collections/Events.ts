import type { CollectionConfig, DateField } from 'payload'

import { isAdminOrCopywriter, isAdminOrCopywriterOrPublished } from '@/access'
import { ADMIN_GROUPS } from '@/adminGroups'
import { slug } from '@/fields/slug'
import { validateUrl } from '@/fields/validateUrl'
import { WARSAW_TIMEZONE } from '@/fields/warsawTimezone'

// Etkinlik tarihleri Varşova saatiyle girilir (ayrıntı: fields/warsawTimezone.ts).

const dateAdmin: DateField['admin'] = {
  date: {
    pickerAppearance: 'dayAndTime',
    displayFormat: 'd MMM yyyy HH:mm',
    timeIntervals: 15,
  },
}

// Kayıt yöntemleri. Faz 5'te site içi form için buraya { label: 'On-site form', value: 'internal' }
// eklenip ilgili alanlar `mode === 'internal'` koşuluyla gösterilecek.
const REGISTRATION_MODES = [
  { label: 'No registration', value: 'none' },
  { label: 'External link', value: 'external' },
]

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Event', plural: 'Events' },
  admin: {
    group: ADMIN_GROUPS.content,
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'startDate', '_status'],
  },
  // En yeni / en ileri tarihli etkinlik en üstte
  defaultSort: '-startDate',
  versions: {
    drafts: true,
  },
  access: {
    // Ziyaretçi yalnızca yayınlanmış etkinlikleri görür; iki rol taslakları da görür.
    // Yaklaşan/geçmiş ayrımı için alan yok: frontend bunu startDate'ten hesaplar.
    read: isAdminOrCopywriterOrPublished,
    create: isAdminOrCopywriter,
    update: isAdminOrCopywriter,
    delete: isAdminOrCopywriter,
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
      name: 'type',
      label: 'Type',
      type: 'select',
      required: true,
      defaultValue: 'event',
      options: [
        { label: 'Event', value: 'event' },
        { label: 'Webinar', value: 'webinar' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          label: 'Start',
          type: 'date',
          required: true,
          timezone: WARSAW_TIMEZONE,
          admin: { ...dateAdmin, width: '50%' },
        },
        {
          name: 'endDate',
          label: 'End',
          type: 'date',
          timezone: WARSAW_TIMEZONE,
          admin: { ...dateAdmin, width: '50%' },
          validate: (value, { siblingData }) => {
            const start = (siblingData as { startDate?: Date | string | null }).startDate
            if (value && start && new Date(value) < new Date(start)) {
              return 'End cannot be before start.'
            }
            return true
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'location',
          label: 'Location',
          type: 'text',
          admin: {
            width: '50%',
            description: 'E.g. "Faculty of Psychology, University of Warsaw" or "Online".',
          },
        },
        {
          name: 'onlineUrl',
          label: 'Online link',
          type: 'text',
          validate: validateUrl,
          admin: { width: '50%', description: 'Zoom, Teams, etc. (optional).' },
        },
      ],
    },
    {
      name: 'organizer',
      label: 'Organizer',
      type: 'text',
      defaultValue: 'PAIR Research Lab',
    },
    {
      name: 'cardText',
      label: 'Card text',
      type: 'textarea',
      required: true,
      maxLength: 280,
      admin: { description: 'Summary shown on event cards. Max 280 characters.' },
    },
    {
      name: 'cardTextShort',
      label: 'Short card text',
      type: 'textarea',
      required: true,
      maxLength: 160,
      admin: { description: 'Shorter summary for narrow cards. Max 160 characters.' },
    },
    {
      name: 'content',
      label: 'Content',
      type: 'richText',
      admin: { description: 'Main text on the event detail page.' },
    },
    {
      name: 'images',
      label: 'Images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 1,
      admin: {
        isSortable: true,
        description: 'The first image is used as the cover image. Drag to reorder.',
      },
    },
    {
      name: 'speakers',
      label: 'Speakers',
      type: 'relationship',
      relationTo: 'speakers',
      hasMany: true,
      admin: {
        isSortable: true,
        description: 'Shown on the site in this order. Drag to reorder.',
      },
    },
    {
      name: 'registration',
      label: 'Registration',
      type: 'group',
      fields: [
        {
          name: 'mode',
          label: 'Registration method',
          type: 'select',
          required: true,
          defaultValue: 'none',
          options: REGISTRATION_MODES,
        },
        {
          name: 'externalUrl',
          label: 'Registration link',
          type: 'text',
          // Koşul sağlanmazsa Payload bu alanın doğrulamasını atlar,
          // yani zorunluluk yalnız mode = external iken geçerlidir.
          required: true,
          validate: validateUrl,
          admin: {
            condition: (_, siblingData) => siblingData?.mode === 'external',
            description: 'E.g. a Luma registration page.',
          },
        },
      ],
    },
  ],
}
