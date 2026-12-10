import type { CollectionBeforeChangeHook } from 'payload'

// Veritabanındaki ilk kullanıcı oluşturulurken rolünü otomatik olarak "admin" yapar.
// İlk kullanıcı kaydı (registerFirstUser) erişim kontrolünü atladığı için
// rol, istemciden gelen veriye değil buradaki kontrole göre belirlenir.
export const assignFirstUserAdmin: CollectionBeforeChangeHook = async ({
  data,
  operation,
  req,
}) => {
  if (operation !== 'create') return data

  const { totalDocs } = await req.payload.count({
    collection: 'users',
    req, // aynı transaction içinde kalmak için
  })

  if (totalDocs === 0) {
    return { ...data, roles: 'admin' }
  }

  return data
}
