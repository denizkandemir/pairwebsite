import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { isAdmin } from '@/access'
import { ADMIN_GROUPS } from '@/adminGroups'

// Sosyal medya platformları. İkonlar frontend'de platforma göre seçilir; burada SVG saklanmaz.
const PLATFORMS = [
  { label: 'Instagram', value: 'instagram' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Email', value: 'email' },
  { label: 'Other', value: 'other' },
]

// Bağlantı: e-posta için mailto:, diğer platformlar için http(s) adresi
const validateSocialUrl: TextFieldSingleValidation = (value, { req, siblingData }) => {
  if (!value) return req.t('validation:required')

  const isEmail = (siblingData as { platform?: string }).platform === 'email'
  try {
    const { protocol } = new URL(value)
    if (isEmail ? protocol === 'mailto:' : protocol === 'http:' || protocol === 'https:') return true
  } catch {
    // Geçersiz adres: aşağıdaki hata mesajı döner
  }

  return isEmail
    ? 'Enter a mailto: link, e.g. mailto:sknpair@uw.edu.pl.'
    : 'Enter a valid URL (must start with https://).'
}

// Sitenin genel ayarları (tek kayıt): iletişim e-postası ve sosyal medya bağlantıları
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: {
    group: ADMIN_GROUPS.administration,
  },
  access: {
    // Footer ve iletişim sayfası için herkese açık; yalnız admin değiştirebilir
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      name: 'contactEmail',
      label: 'Contact email',
      type: 'email',
    },
    {
      name: 'socialLinks',
      label: 'Social links',
      type: 'array',
      labels: { singular: 'Social link', plural: 'Social links' },
      admin: {
        description: 'Shown on the site in this order. Icons are chosen automatically by platform.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              label: 'Platform',
              type: 'select',
              required: true,
              options: PLATFORMS,
              admin: { width: '25%' },
            },
            {
              name: 'handle',
              label: 'Handle',
              type: 'text',
              required: true,
              admin: {
                width: '25%',
                description: 'Text shown on the site, e.g. "pair.skn".',
              },
            },
            {
              name: 'url',
              label: 'URL',
              type: 'text',
              required: true,
              validate: validateSocialUrl,
              admin: {
                width: '50%',
                description: 'Profile URL, or a mailto: link for email.',
              },
            },
          ],
        },
      ],
    },
  ],
}
