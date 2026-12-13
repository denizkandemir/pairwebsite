import type { TextFieldSingleValidation } from 'payload'

// Bağlantı alanları için: değer verilmişse http(s) ile başlayan geçerli bir adres olmalı.
// Özel validate Payload'ın varsayılan doğrulamasının yerini aldığı için
// zorunluluk kontrolü de burada yapılır (alanın `required` ayarına göre).
export const validateUrl: TextFieldSingleValidation = (value, { req, required }) => {
  if (!value) {
    // Payload'ın kendi "zorunlu alan" mesajı (panel dilinde)
    return required ? req.t('validation:required') : true
  }

  try {
    const { protocol } = new URL(value)
    if (protocol === 'http:' || protocol === 'https:') return true
  } catch {
    // Geçersiz adres: aşağıdaki hata mesajı döner
  }

  return 'Enter a valid URL (must start with https://).'
}
