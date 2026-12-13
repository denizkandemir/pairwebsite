# PAIR – Backend

PAIR web sitesinin içerik yönetim backend'i. [Payload CMS 3](https://payloadcms.com/docs) ve Next.js 16 ile yazıldı, veritabanı PostgreSQL.

Backend'in kendi ön yüzü yok. Kök adres (`/`) yönetim paneline (`/admin`) yönlenir. Site ön yüzü `../frontend` klasöründe.

## Gereksinimler

- Node.js `^22.23.4` veya `>=24.22.1`
- npm (projede `package-lock.json` var; pnpm ya da yarn kullanmayın)
- Docker (yerel PostgreSQL için)

## Kurulum

```bash
cd backend
cp .env.example .env        # sonra değerleri doldurun (aşağıya bakın)
npm install
docker compose up -d db     # PostgreSQL'i arka planda başlatır
npm run dev                 # http://localhost:3001 → /admin
```

Veritabanı konteyneri `127.0.0.1:5433` portunu dinler (makinedeki başka bir Postgres ile çakışmasın diye 5432 değil). Veriler `pair_pgdata` volume'unda kalıcıdır.

Konteyneri durdurmak için `docker compose stop db` kullanın. `docker compose down -v` volume'u da siler, yani **tüm veriler gider**.

## Ortam değişkenleri (`.env`)

| Değişken            | Açıklama                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_PASSWORD` | Docker'daki Postgres kullanıcısının (`pair`) şifresi. `docker compose` bu değeri `.env`'den okur.                                |
| `DATABASE_URL`      | Payload'ın bağlandığı adres: `postgres://pair:<POSTGRES_PASSWORD>@127.0.0.1:5433/pair`. Şifre, yukarıdakiyle aynı olmalı.          |
| `PAYLOAD_SECRET`    | JWT ve şifreleme için gizli anahtar. Uzun ve rastgele olsun, örneğin `openssl rand -hex 32`. Değiştirilirse tüm oturumlar düşer. |
| `PAYLOAD_PUBLIC_SERVER_URL` | Backend'in dışarıdan erişilen tam adresi, sonda `/` olmadan. API'deki dosya url'leri bununla başlar. Varsayılan `http://localhost:3001`. Canlıda mutlaka ayarlayın. |
| `FRONTEND_URLS`     | CORS ve CSRF için izin verilen frontend origin'leri, virgülle ayrılmış. Varsayılan yerelde `http://localhost:5173`, canlıda (`NODE_ENV=production`) `https://sknpair.com,https://www.sknpair.com`. |
| `S3_*`              | Dosya depolama (isteğe bağlı). Ayrıntılar için [Dosya depolama](#dosya-depolama) bölümüne bakın.                                  |

`.env` dosyası git'e eklenmez. Paylaşılması gereken bir değer olursa `.env.example`'ı güncelleyin.

## npm komutları

| Komut                        | Ne yapar                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`                | Geliştirme sunucusu (http://localhost:3001)                                  |
| `npm run devsafe`            | `.next` önbelleğini silip geliştirme sunucusunu başlatır                     |
| `npm run build`              | Production derlemesi                                                         |
| `npm start`                  | Derlenmiş uygulamayı çalıştırır                                              |
| `npm run generate:types`     | Koleksiyonlardan `src/payload-types.ts` dosyasını yeniden üretir             |
| `npm run generate:importmap` | Panel için özel bileşen import haritasını yeniden üretir                     |
| `npm run lint`               | ESLint                                                                       |
| `npx tsc --noEmit`           | Tip kontrolü                                                                 |
| `npm run test:int`           | Entegrasyon testleri (Vitest)                                                |
| `npm run test:e2e`           | Uçtan uca testler (Playwright; gerekirse dev sunucusunu kendisi başlatır)    |
| `npm test`                   | İki test grubunu sırayla çalıştırır                                          |

Koleksiyonlarda alan ekleyip çıkardıktan sonra `npm run generate:types` çalıştırın. Panele özel bileşen eklediyseniz `npm run generate:importmap` da çalıştırın.

> Testler `.env`'deki veritabanını kullanır. Admin e2e testi `dev@payloadcms.com` kullanıcısını oluşturur ve test bitince siler.

## Veritabanı şeması

Henüz migration kullanılmıyor. Geliştirme sırasında Payload şemayı koleksiyon tanımlarına göre otomatik günceller (`push` modu). Production'a geçmeden önce migration akışına geçilmeli:

```bash
npm run payload migrate:create
npm run payload migrate
```

## İlk admin kullanıcısı

1. Boş bir veritabanıyla `npm run dev` çalıştırıp http://localhost:3001 adresini açın.
2. Payload sizi "ilk kullanıcıyı oluştur" ekranına götürür.
3. Burada oluşturulan kullanıcı otomatik olarak **admin** olur.

Sonraki kullanıcıları yalnızca bir admin, panelden **Users → Create New** ile ekleyebilir. Dışarıdan kayıt olunamaz.

Uygulama her açılışta veritabanında en az bir admin olup olmadığını kontrol eder. Hiç admin yoksa (örneğin rol sistemi eklenmeden önce oluşturulmuş kullanıcılar varsa) **en eski kullanıcı** admin yapılır ve bu durum sunucu log'una yazılır.

## Roller

Her kullanıcının tek bir rolü vardır. Yeni kullanıcıların varsayılan rolü `copywriter`'dır.

| Yetki                                  | `admin`        | `copywriter`         |
| -------------------------------------- | -------------- | -------------------- |
| Yönetim paneline giriş                 | ✅             | ✅                   |
| Kullanıcıları görme                    | Hepsi          | Yalnızca kendisi     |
| Kullanıcı bilgilerini güncelleme       | Hepsi          | Yalnızca kendisi     |
| Kullanıcı oluşturma / silme            | ✅             | ❌                   |
| Rol atama / değiştirme                 | ✅             | ❌ (kendisi dahil)   |

Rol JWT'ye de yazılır (`saveToJWT`). Ancak Payload her istekte kullanıcıyı veritabanından okuduğu için rol değişikliği bir sonraki istekte hemen geçerli olur.

Erişim kuralları `src/access/` altında:

- `isAdmin`: yalnızca admin (koleksiyon seviyesi)
- `isAdminOrCopywriter`: iki rolden biri (koleksiyon seviyesi)
- `isAdminOrSelf`: admin her kaydı, diğer kullanıcılar yalnızca kendi kaydını görür
- `isAdminField`: yalnızca admin (alan seviyesi)

- `isAdminOrCopywriterOrPublished`: iki rol taslaklar dahil her kaydı, ziyaretçiler yalnızca yayınlanmışları görür (taslak akışı olan koleksiyonlar)

Yeni koleksiyonlarda bu yardımcıları kullanın.

## Panel menüsü ve site ayarları

Panel metinleri İngilizcedir. Menü üç gruba ayrılır (`src/adminGroups.ts`):

| Grup             | İçindekiler                                  |
| ---------------- | -------------------------------------------- |
| `Content`        | Events, Articles, Speakers, Categories       |
| `Media`          | Images (`media`), Documents                  |
| `Administration` | Users, Site settings                         |

Grupların menüdeki sırası, `payload.config.ts`'teki `collections` dizisinin sırasından gelir.

**Site settings** (`site-settings` global'i, `src/globals/SiteSettings.ts`): iletişim e-postası (`contactEmail`) ve sosyal medya bağlantıları (`socialLinks`). Her bağlantıda şu alanlar var:

- `platform`: `instagram`, `linkedin`, `facebook`, `email` ya da `other`.
- `handle`: sitede görünen metin, örneğin `pair.skn`.
- `url`: `email` için `mailto:` bağlantısı, diğerleri için `https://` adresi.

İkonlar frontend'de platforma göre seçilir; backend SVG saklamaz. Okuma herkese açıktır (`GET /api/globals/site-settings`), güncellemeyi yalnızca `admin` yapabilir.

## Silme koruması

Payload kullanımdaki bir kaydın silinmesini kendisi engellemez. Postgres'te ilişkiler yabancı anahtarlarla tutulur ve silme sırasında sessizce düzeltilir:

- Tekli ilişki ve upload alanları boşalır (`ON DELETE SET NULL`). Alan zorunlu olsa bile boş kalır.
- `hasMany` ilişkilerde öğe listeden düşer (`ON DELETE CASCADE`).

Bu yüzden aşağıdaki koleksiyonlarda bir `beforeDelete` hook'u (`src/hooks/preventDeleteIfReferenced.ts`) silmeyi engeller:

| Silinen kayıt | Engelleyen kullanım                                      |
| ------------- | -------------------------------------------------------- |
| Images        | `events.images`, `speakers.photo`, `articles.coverImage` |
| Documents     | `articles.document`                                      |
| Speakers      | `events.speakers`                                        |
| Categories    | `articles.category`                                      |

- **Sonuç:** silme `409` ile reddedilir. Mesajda kaydın kullanıldığı yerler başlıklarıyla listelenir, örneğin `Events: "…"; Articles: "…"`.
- **Taslaklar:** hem yayındaki hal hem en son taslak aranır, yani yalnızca taslakta kullanılan bir kayıt da korunur. Eski sürümlerdeki kullanımlar sayılmaz.
- **Dosyalar:** engellenen silmede dosya da diskten ya da bucket'tan silinmez.

Yeni bir ilişki alanı eklerseniz ilgili koleksiyonun `preventDeleteIfReferenced([...])` listesine de ekleyin.

## Dosya depolama

Yüklenen dosyalar iki koleksiyonda tutulur:

| Koleksiyon  | Ne için                                  | Kabul edilen türler | Zorunlu alan |
| ----------- | ---------------------------------------- | ------------------- | ------------ |
| `media`     | Görseller                                | JPEG, PNG, WebP, AVIF, GIF (SVG yok) | `alt` |
| `documents` | Bülten PDF'leri, docx öneri dosyaları    | PDF, docx           | `title`      |

- **Okuma** herkese açıktır. Oluşturma, güncelleme ve silme `admin` ile `copywriter` rollerine açıktır.
- **Boyut sınırı** dosya başına 10 MB'tır. Sınır `src/payload.config.ts` içinde `MAX_UPLOAD_BYTES` / `upload.limits.fileSize` ile tanımlıdır. Aşan yükleme `413` ile reddedilir.
- **Görsel boyutları:** Her görselden sharp ile WebP formatında `thumbnail` (400px), `card` (800px) ve `cover` (1600px genişlik) üretilir. En-boy oranı korunur. Orijinali hedef genişlikten küçükse o boyut büyütülerek üretilmez. Panelde odak noktası seçilebilir.

### Yerel geliştirme

`S3_BUCKET` boşsa S3 eklentisi kapalıdır. Dosyalar proje kökündeki `media/` ve `documents/` klasörlerine yazılır. Bu klasörler git'e eklenmez. Yerelde ek bir ayar gerekmez.

### Railway Bucket

Production'da dosyalar Railway Bucket'ta (S3 uyumlu) tutulur. Ayarlar `src/storage.ts` içinde. Değerler bucket'ın **Credentials** sekmesinde bulunur. Railway servisinde değişken referansıyla bağlanabilir, örneğin `S3_BUCKET=${{Bucket.BUCKET}}` (bucket servisinin adı farklıysa ona göre değiştirin).

| Değişken               | Railway karşılığı   | Not                                                    |
| ---------------------- | ------------------- | ------------------------------------------------------ |
| `S3_BUCKET`            | `BUCKET`            | `RAILWAY_BUCKET_NAME` değil; S3 API'deki gerçek ad     |
| `S3_ENDPOINT`          | `ENDPOINT`          | Örn. `https://t3.storageapi.dev`                       |
| `S3_REGION`            | `REGION`            | Genelde `auto` (boşsa `auto` kullanılır)               |
| `S3_ACCESS_KEY_ID`     | `ACCESS_KEY_ID`     |                                                        |
| `S3_SECRET_ACCESS_KEY` | `SECRET_ACCESS_KEY` |                                                        |
| `S3_FORCE_PATH_STYLE`  | —                   | Varsayılan `false`. Ayrıntısı aşağıda.                 |

**Path-style mi, virtual-hosted mı?** Railway yeni bucket'larda virtual-hosted stil kullanır, bu da AWS SDK'nın varsayılanıdır. Bu yüzden `forcePathStyle` varsayılan olarak kapalıdır. Eski bucket'lar path-style isteyebilir. Credentials sekmesi path-style gösteriyorsa `S3_FORCE_PATH_STYLE=true` verin.

**Dosyalar nasıl sunuluyor?** Railway bucket'ları özeldir; public bucket desteklenmiyor. Akış şöyle:

1. Dosya adresi `/api/media/file/<ad>` (veya `/api/documents/file/<ad>`) olarak kalır.
2. Payload isteği alır ve koleksiyonun okuma erişimini kontrol eder.
3. Payload istemciyi 1 saat geçerli bir imzalı S3 URL'sine `302` ile yönlendirir (`signedDownloads`).
4. Dosyanın kendisi doğrudan bucket'tan iner.

Dosyayı Payload'ın kendisinin akıtması yerine bu yöntemi seçtik çünkü:

- Dosya baytları backend servisinden geçmez. Railway'de bucket egress ücretsiz, servis egress ücretlidir. Büyük PDF'ler sunucuyu meşgul etmez.
- Erişim kontrolü yine Payload'da yapılır. Bir koleksiyonun okuması ileride kısıtlanırsa dosyalar da otomatik olarak kısıtlanır.
- Kalıcı adres Payload adresidir. İmzalı URL'nin süresinin dolması sorun olmaz, çünkü her istekte yenisi üretilir.

Bedeli: Her dosya için fazladan bir yönlendirme adımı olur ve imzalı URL'ler değiştiği için tarayıcı/CDN önbelleği Payload üzerinden akıtmaya göre daha zayıftır. Görsel trafiği artarsa ön yüze bir CDN/görsel optimizasyon katmanı eklemek yeniden değerlendirilebilir.

`alwaysInsertFields` açık olduğu için eklentinin eklediği `prefix` alanı, S3 kapalıyken de şemada bulunur. Böylece yerel ve production veritabanı şemaları aynı kalır.

## Proje yapısı

```txt
src/
├── access/              # Rol tabanlı erişim yardımcıları
├── app/(payload)/       # Payload paneli ve REST/GraphQL API rotaları (otomatik, elle düzenlemeyin)
├── collections/
│   ├── Users.ts         # Panel kullanıcıları ve rolleri
│   ├── Media.ts         # Görseller
│   ├── Documents.ts     # PDF ve docx dosyaları
│   ├── Speakers.ts      # Etkinlik konuşmacıları
│   ├── Events.ts        # Etkinlikler ve webinarlar (taslak/yayın akışı)
│   ├── Categories.ts    # Bülten yazısı kategorileri
│   └── Articles.ts      # Bülten yazıları (taslak/yayın akışı, tek öne çıkan yazı)
├── globals/
│   └── SiteSettings.ts  # İletişim e-postası ve sosyal medya bağlantıları
├── fields/              # Ortak alan yardımcıları (slug, URL doğrulama, Varşova saat dilimi)
├── hooks/               # Admin kontrolü, öne çıkan yazıyı tekilleştirme, silme koruması
├── adminGroups.ts       # Panel menü grupları
├── payload.config.ts    # Koleksiyonlar, global'ler, eklentiler, CORS/CSRF, yükleme boyutu sınırı
├── storage.ts           # Railway Bucket (S3) ayarları
└── payload-types.ts     # Otomatik üretilir (npm run generate:types)
tests/
├── e2e/                 # Playwright
├── int/                 # Vitest
└── helpers/
```

API adresleri:

- REST: `/api/<koleksiyon>`, örneğin `/api/media`
- GraphQL: `/api/graphql`
- GraphQL playground: `/api/graphql-playground`

## Kaynaklar

- Payload dokümantasyonu: https://payloadcms.com/docs
- Projeye özel Payload notları: `.claude/skills/payload/SKILL.md`
