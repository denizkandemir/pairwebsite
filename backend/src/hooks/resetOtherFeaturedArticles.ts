import type { CollectionAfterChangeHook, Where } from 'payload'

import type { Article } from '@/payload-types'

// Bu hook'un tetiklediği güncellemelerde hook'un tekrar çalışmaması için bayrak
const SKIP_FLAG = 'skipResetOtherFeatured'

// Aynı anda yalnız bir yazı öne çıkan olabilir. Bir yazı öne çıkan olarak YAYINLANINCA
// diğer yazıların işareti kaldırılır. Taslak kaydı canlıdaki öne çıkan yazıyı değiştirmez;
// değişiklik ancak yayınlanınca geçerli olur.
//
// Dikkat: Payload'da taslak akışı açıkken normal (draft: false) güncelleme, belgenin en son
// sürümünü (bekleyen bir taslak olabilir) temel alıp yayınlar. Başkasının yarım taslağını
// istemeden yayınlamamak için bekleyen taslağı olan yazılar ayrı ele alınır.
//
// Tüm iç işlemler `req` ile çağrılır: aynı transaction içinde kalırlar, hata olursa
// asıl kayıtla birlikte geri alınırlar.
export const resetOtherFeaturedArticles: CollectionAfterChangeHook<Article> = async ({
  doc,
  req,
  context,
}) => {
  if (context[SKIP_FLAG]) return doc
  if (!doc.isFeatured || doc._status !== 'published') return doc

  const { payload } = req
  const others: Where = { and: [{ isFeatured: { equals: true } }, { id: { not_equals: doc.id } }] }

  // Yayındaki hali öne çıkan olan diğer yazılar (ana tablo)
  const featuredPublished = await payload.find({
    collection: 'articles',
    where: others,
    depth: 0,
    pagination: false,
    select: { isFeatured: true },
    req,
  })

  // En son sürümü (taslak olabilir) öne çıkan olan diğer yazılar
  const featuredLatest = await payload.find({
    collection: 'articles',
    where: others,
    draft: true,
    depth: 0,
    pagination: false,
    select: { isFeatured: true, _status: true },
    req,
  })

  const handled = new Set<number>()

  for (const other of featuredLatest.docs) {
    const hasPendingDraft = other._status !== 'published'

    // Bekleyen taslak yoksa normal güncelleme yeni bir yayın sürümü oluşturur.
    // Varsa yalnız taslağı güncelle; yayındaki hali aşağıda ayrıca düzeltilir.
    await payload.update({
      collection: 'articles',
      id: other.id,
      data: { isFeatured: false },
      draft: hasPendingDraft,
      depth: 0,
      context: { [SKIP_FLAG]: true },
      req,
    })

    if (!hasPendingDraft) handled.add(other.id)
  }

  // Bekleyen taslağı olan (veya taslağında işareti zaten kaldırılmış) yazıların yayındaki hali:
  // yalnız bu alanı doğrudan veritabanında değiştir, taslak yayınlanmasın.
  for (const other of featuredPublished.docs) {
    if (handled.has(other.id)) continue

    await payload.db.updateOne({
      collection: 'articles',
      id: other.id,
      data: { isFeatured: false },
      returning: false,
      req,
    })
  }

  return doc
}
