import { s3Storage } from '@payloadcms/storage-s3'

// Railway Bucket (S3 uyumlu) depolaması.
// S3_BUCKET tanımlı değilse eklenti kapalıdır ve dosyalar yerel diske
// (proje kökünde media/ ve documents/ klasörlerine) yazılır.
export const isS3Enabled = Boolean(process.env.S3_BUCKET)

export const storagePlugin = s3Storage({
  enabled: isS3Enabled,
  // Eklenti kapalıyken de "prefix" alanı şemaya eklensin; böylece yerel ve
  // production veritabanı şemaları aynı kalır.
  alwaysInsertFields: true,
  collections: {
    media: true,
    documents: true,
  },
  // Railway bucket'ları özeldir (public bucket desteklenmiyor).
  // Dosya adresi yine /api/<koleksiyon>/file/<dosya> olarak kalır: Payload önce okuma
  // erişimini kontrol eder, sonra istemciyi kısa ömürlü imzalı URL'ye (302) yönlendirir.
  // Dosya baytları backend'den geçmez (Railway'de bucket egress ücretsiz, servis egress ücretli).
  signedDownloads: {
    expiresIn: 60 * 60, // saniye; imzalı URL 1 saat geçerli
  },
  bucket: process.env.S3_BUCKET || '',
  config: {
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION || 'auto',
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
    // Railway yeni bucket'larda virtual-hosted stil kullanır (varsayılan, false).
    // Eski bucket'lar path-style isteyebilir; bucket'ın Credentials sekmesi hangisi
    // olduğunu gösterir. Gerekirse S3_FORCE_PATH_STYLE=true verin.
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
  },
})
