import type { Payload } from 'payload'

// Uygulama açılışında (onInit) çalışır. Rol alanı eklenmeden önce oluşturulmuş
// kullanıcılar veritabanında varsayılan "copywriter" rolünü alır; bu durumda
// hiç admin kalmayabilir. Hiç admin yoksa en eski kullanıcı admin yapılır.
export const ensureAdminExists = async (payload: Payload): Promise<void> => {
  const { totalDocs: adminCount } = await payload.count({
    collection: 'users',
    where: { roles: { equals: 'admin' } },
  })

  if (adminCount > 0) return

  const { docs } = await payload.find({
    collection: 'users',
    sort: 'createdAt',
    limit: 1,
    depth: 0,
    pagination: false,
  })

  const oldestUser = docs[0]
  if (!oldestUser) return // henüz kullanıcı yok; ilk kayıtta hook admin atar

  await payload.update({
    collection: 'users',
    id: oldestUser.id,
    data: { roles: 'admin' },
  })

  payload.logger.info(`Hiç admin bulunamadı; en eski kullanıcı admin yapıldı: ${oldestUser.email}`)
}
