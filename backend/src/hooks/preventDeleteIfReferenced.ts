import type { CollectionBeforeDeleteHook, CollectionSlug, PayloadRequest } from 'payload'
import { APIError } from 'payload'

// Bu kaydı gösteren bir alan: hangi koleksiyonun hangi alanı (ilişki veya upload, tekli ya da hasMany)
export type Reference = {
  collection: CollectionSlug
  field: string
}

// Hata mesajında koleksiyon başına en fazla bu kadar başlık listelenir
const MAX_TITLES = 5

// Payload'ın varsayılanı (3.93, Postgres): silme engellenmez, hata da verilmez. Yabancı anahtarlar
// sessizce davranır: tekli ilişki/upload sütunları ON DELETE SET NULL (zorunlu alan bile boşalır),
// hasMany ilişkilerin _rels satırları ON DELETE CASCADE (öğe listeden düşer). Bu hook, kayıt
// kullanımdayken silmeyi baştan engeller ve nerede kullanıldığını söyler.
//
// Hem yayındaki hal (ana tablo) hem en son sürüm (draft: true; bekleyen taslak) aranır; böylece
// yalnız taslakta ya da yalnız yayında kullanılan kayıtlar da yakalanır. Eski sürümlerdeki
// kullanımlar sayılmaz (o sürümlerde alan silinince boşalır).
//
// beforeDelete, Payload dosyaları ve sürümleri silmeden önce çalışır; hata fırlatınca hiçbir şey silinmez.
export const preventDeleteIfReferenced =
  (references: Reference[]): CollectionBeforeDeleteHook =>
  async ({ id, collection, req }) => {
    const usages: string[] = []

    for (const { collection: slug, field } of references) {
      const titles = await findReferencingTitles({ slug, field, id, req })
      if (titles.length === 0) continue

      const config = req.payload.collections[slug].config
      const shown = titles.slice(0, MAX_TITLES).map((title) => `"${title}"`)
      if (titles.length > MAX_TITLES) shown.push(`and ${titles.length - MAX_TITLES} more`)
      usages.push(`${labelOf(config.labels?.plural, slug)}: ${shown.join(', ')}`)
    }

    if (usages.length === 0) return

    const name = labelOf(collection.labels?.singular, collection.slug).toLowerCase()
    // isPublic: mesaj production'da da panelde/API yanıtında görünsün. 409: kayıt kullanımda.
    throw new APIError(
      `This ${name} cannot be deleted because it is still in use. ${usages.join('; ')}. ` +
        'Remove it from these first, then delete it.',
      409,
      null,
      true,
    )
  }

// Kaydı kullanan belgelerin başlıkları (yayındaki hal ve en son sürüm birleştirilerek, tekrarsız)
const findReferencingTitles = async ({
  slug,
  field,
  id,
  req,
}: {
  slug: CollectionSlug
  field: string
  id: number | string
  req: PayloadRequest
}): Promise<string[]> => {
  const titleField = req.payload.collections[slug].config.admin?.useAsTitle ?? 'id'
  const titlesById = new Map<string | number, string>()

  for (const draft of [false, true]) {
    const { docs } = await req.payload.find({
      collection: slug,
      where: { [field]: { equals: id } },
      draft,
      depth: 0,
      pagination: false,
      select: { [titleField]: true },
      // Erişimden bağımsız tüm kullanımlar sayılsın
      overrideAccess: true,
      req,
    })

    for (const doc of docs) {
      // Başlık alanı koleksiyona göre değişir; tip birleşiminden dinamik okuma için
      const title = (doc as unknown as Record<string, unknown>)[titleField]
      titlesById.set(doc.id, typeof title === 'string' && title ? title : `#${doc.id}`)
    }
  }

  return [...titlesById.values()]
}

// Koleksiyon etiketi düz metinse onu, değilse slug'ı kullan
const labelOf = (label: unknown, fallback: string): string =>
  typeof label === 'string' ? label : fallback
