import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Documents } from './collections/Documents'
import { Media } from './collections/Media'
import { Speakers } from './collections/Speakers'
import { Events } from './collections/Events'
import { Categories } from './collections/Categories'
import { Articles } from './collections/Articles'
import { ensureAdminExists } from './hooks/ensureAdminExists'
import { storagePlugin } from './storage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Tek dosya için yükleme üst sınırı (görseller ve belgeler). Aşılırsa istek 413 ile reddedilir.
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB

// Origin'ler tarayıcının gönderdiği Origin başlığıyla birebir karşılaştırılır,
// bu yüzden sondaki "/" atılır (https://sknpair.com/ ≠ https://sknpair.com).
const stripTrailingSlash = (url: string) => url.trim().replace(/\/+$/, '')

// Backend'in dışarıdan erişilen tam adresi. API'nin döndürdüğü dosya url'leri
// (örn. /api/media/file/x.webp) bu adresle başlayan tam adrese çevrilir.
// Canlıda mutlaka ayarlanmalı, yoksa url'ler localhost'u gösterir.
const serverURL = stripTrailingSlash(
  process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3001',
)

// Frontend'in origin listesi (virgülle ayrılmış). FRONTEND_URLS verilmezse ortama göre varsayılan kullanılır.
const DEFAULT_FRONTEND_URLS =
  process.env.NODE_ENV === 'production'
    ? 'https://sknpair.com,https://www.sknpair.com'
    : 'http://localhost:5173'

const frontendURLs = (process.env.FRONTEND_URLS || DEFAULT_FRONTEND_URLS)
  .split(',')
  .map(stripTrailingSlash)
  .filter(Boolean)

export default buildConfig({
  serverURL,
  // Bu origin'lerden gelen tarayıcı isteklerine CORS izni verilir.
  cors: frontendURLs,
  // Payload oturum çerezini yalnızca bu origin'lerden gelen isteklerde kabul eder (CSRF koruması).
  // serverURL'i eklemeye gerek yok: Payload, serverURL boş değilse onu listeye kendisi ekler
  // (admin paneli bu sayede çalışmaya devam eder).
  csrf: frontendURLs,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Documents, Speakers, Events, Categories, Articles],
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
