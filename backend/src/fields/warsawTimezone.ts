// Tarih alanları için ortak saat dilimi ayarı (date alanının `timezone` seçeneği).
// Liste tek seçenekli olduğu için Payload bunu varsayılan yapar ve seçim kutusunu gizler.
// Değer veritabanında UTC olarak, seçilen saat dilimi ise yanındaki <alan>_tz sütununda saklanır.
// Europe/Warsaw Payload'ın varsayılan listesinde olmadığı için açıkça veriliyor.
export const WARSAW_TIMEZONE = {
  supportedTimezones: [{ label: 'Warsaw', value: 'Europe/Warsaw' }],
}
