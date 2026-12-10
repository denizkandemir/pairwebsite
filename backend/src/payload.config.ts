import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Documents } from './collections/Documents'
import { Media } from './collections/Media'
import { ensureAdminExists } from './hooks/ensureAdminExists'
import { storagePlugin } from './storage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Tek dosya için yükleme üst sınırı (görseller ve belgeler). Aşılırsa istek 413 ile reddedilir.
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Documents],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  // Dosya boyutu sınırı tüm upload koleksiyonları için burada, global olarak tanımlı
  upload: {
    limits: {
      fileSize: MAX_UPLOAD_BYTES,
    },
  },
  plugins: [storagePlugin],
  // Açılışta en az bir admin olduğundan emin ol (rol alanı öncesi kullanıcılar için)
  onInit: async (payload) => {
    await ensureAdminExists(payload)
  },
})
