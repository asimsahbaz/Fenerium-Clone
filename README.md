# Fener Store — fenerium.com Arayüz Klonu

Web Programlama dersi dönem projesi. [fenerium.com](https://fenerium.com/) e-ticaret sitesinin ön yüzü
**Nuxt 3 + TypeScript + Pinia + Express + Firebase** ile, Atomic Design ilkelerine göre yeniden yazılmıştır.

> **Etik not:** Bu bir eğitim projesidir. Mağaza adı **"Fener Store"**dur; resmî bir kulüp mağazası değildir ve
> hiçbir kulüp/şirketle bağlantısı yoktur (sitenin altbilgisinde de yazar). Arma kurgusaldır. Hedef sitenin logosu, fotoğrafları ve metinleri kopyalanmamış, siteden veri
> kazınmamıştır (scraping yok). Ürün görselleri `scripts/generate-data.ts` ile üretilen SVG çizimlerdir;
> ürün, marka, oyuncu ve mağaza adları uydurmadır. Site arama motorlarına kapalıdır (`noindex`, `robots.txt`).

![Ana sayfa](docs/ekran-goruntuleri/01-anasayfa.jpg)

## İçindekiler

1. [Site seçimi ve gerekçe](#1-site-seçimi-ve-gerekçe)
2. [Hızlı başlangıç](#2-hızlı-başlangıç)
3. [Komutlar](#3-komutlar)
4. [Klasör yapısı](#4-klasör-yapısı)
5. [Render stratejisi (SSR / SSG / CSR)](#5-render-stratejisi-ssr--ssg--csr)
6. [Sayfa ve pencere listesi](#6-sayfa-ve-pencere-listesi)
7. [Express katalog API'si](#7-express-katalog-apisi)
8. [Firebase (Auth + Firestore)](#8-firebase-auth--firestore)
9. [Atomic Design](#9-atomic-design)
10. [Gereksinim karşılama tablosu](#10-gereksinim-karşılama-tablosu)
11. [Bonuslar](#11-bonuslar)
12. [Bilinen eksikler ve sınırlamalar](#12-bilinen-eksikler-ve-sınırlamalar)
13. [Yapay zeka kullanımı](#13-yapay-zeka-kullanımı)

---

## 1. Site seçimi ve gerekçe

**Seçilen site:** fenerium.com — bir spor kulübünün resmi lisanslı ürün mağazası.

Neden bu site?

- **Zengin e-ticaret akışı:** mega menü, filtreli kategori listesi, beden/renk varyantlı ürün detayı,
  forma üzerine **isim-numara kişiselleştirme**, kampanyalar ("sepette %20", "3 al 2 öde"), outlet, mağaza bulucu.
  Bu kadar çeşitli ekran; dinamik rotaları, iç içe rotaları ve farklı render modlarını gerçekçi biçimde göstermeye uygun.
- **Belirgin bir görsel dil:** lacivert/sarı renk sistemi, Bebas Neue başlıklar, kart düzenleri. Tasarım
  token'ları hedef siteden ölçülerek (`docs/TASARIM-NOTLARI.md`) CSS değişkenlerine aktarıldı.
- **Türkçe ve yerel kurallar:** TL fiyat biçimi (`4.999,95₺`), Türkiye telefon/posta kodu doğrulaması,
  taksit tablosu, 81 il listesi.

## 2. Hızlı başlangıç

Gereksinim: **Node.js 22 LTS (≥ 22.12)**, npm 10+. Node 20 ile de açılır ama `npm install` çok sayıda `EBADENGINE` uyarısı verir (bazı bağımlılıklar Node 22+ ister).

```bash
npm install            # bağımlılıklar + nuxt prepare
cp .env.example .env   # Windows: copy .env.example .env
npm run dev:all        # Express API (3001) + Nuxt (3000) tek komutla
```

veya iki ayrı terminalde:

```bash
npm run api   # Express katalog API'si → http://localhost:3001/api
npm run dev   # Nuxt → http://localhost:3000
```

**Demo hesabı (Firebase anahtarı girilmediğinde, yerel demo modu):**

| E-posta | Şifre |
| --- | --- |
| `test@fenerstore.dev` | `Fener2026` |

Bu hesapta 2 adres, 2 örnek sipariş ve yorumlar hazır gelir. Firebase'e bağlanmak için
[8. bölüme](#8-firebase-auth--firestore) bakın. **Not:** `Fener2026` yalnızca tarayıcıda çalışan yerel demo
veritabanının test şifresidir; gerçek bir hesaba ait değildir. Firebase test kullanıcısının şifresi `.env` ile verilir ve depoya girmez.

Kupon kodları: `FENER10` (%10, en az 500 TL), `HOSGELDIN150` (150 TL, en az 1.000 TL).
Test kartı: `4111 1111 1111 1111`, ileri bir tarih, CVV `123` (ödeme **simülasyondur**, kart bilgisi hiçbir yere kaydedilmez).

## 3. Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev:all` | API + Nuxt geliştirme sunucusu (tek komut) |
| `npm run api` / `npm run dev` | API ve Nuxt'u ayrı ayrı çalıştırır |
| `npm run build` | Üretim derlemesi (`nuxt build`). SSG sayfaları için API'yi otomatik başlatır/kapatır |
| `npm run start` | Derlenmiş SSR sunucusunu çalıştırır (`.output/server/index.mjs`) — API ayrıca çalışmalı |
| `npm run generate` | Statik çıktı (`nuxt generate`) → `.output/public` |
| `npm run test` | Vitest — 132 test (birim, API entegrasyon, Pinia store, bileşen) |
| `npm run lint` | ESLint (`no-explicit-any: error`) |
| `npm run typecheck` | `nuxt typecheck` + Express ve Nitro için `tsc` |
| `npm run data:generate` | Örnek katalog verisini ve SVG görselleri yeniden üretir |
| `npm run seed:firebase` | Firebase'e test kullanıcısı + örnek sipariş yükler |

## 4. Klasör yapısı

```
├── assets/css/            tokens.css (tasarım token'ları + karanlık tema), main.css (reset, yardımcılar)
├── components/
│   ├── atoms/             19 atom   (AppButton, AppInput, AppPrice, AppIcon, AppImage, ...)
│   ├── molecules/         38 molecule (ProductCard, FormField, Pagination, ModalShell, ...)
│   └── organisms/         38 organism (SiteHeader, MegaMenu, ProductListing, PaymentForm, ...)
├── composables/           16 composable (useApi, useCart, useFormValidation, useListingQuery, useLocale, ...)
├── content/               bilgilendirme sayfalarının özgün metinleri (SSG)
├── layouts/               5 şablon: default, auth, checkout, account, info
├── locales/               tr.ts, en.ts — tip güvenli i18n mesajları
├── middleware/            auth, guest, cart-not-empty, checkout-step
├── pages/                 38 sayfa dosyası (dinamik + iç içe rotalar)
├── plugins/               firebase.client.ts (servisler), auth.client.ts, locale.client.ts
├── public/                favicon, og-image, robots.txt, üretilmiş SVG görseller
├── scripts/               generate-data.ts, seed-firebase.ts, run-with-api.mjs
├── server/plugins/        Nitro: HTML sıkıştırma, render'ı engellemeyen CSS
├── server-api/            Express 5 katalog API'si (src/ + data/*.json)
├── services/              firebase.ts (Auth + Firestore), local.ts (demo modu), seed.ts
├── stores/                7 Pinia store: auth, cart, favorites, catalog, ui, checkout, account
├── tests/                 unit/, api/, nuxt/ (Vitest)
├── types/                 merkezi TypeScript tipleri (hem Nuxt hem Express kullanır)
├── utils/                 saf fonksiyonlar: fiyat hesabı, doğrulayıcılar, biçimlendirme, ikonlar
├── firestore.rules        Firestore güvenlik kuralları
├── AGENTS.md              yapay zeka ajanı kural dosyası
├── AI-LOG.md              yapay zeka kullanım günlüğü
└── RAPOR.md               kısa proje raporu
```

## 5. Render stratejisi (SSR / SSG / CSR)

Tek doğruluk kaynağı: `nuxt.config.ts > routeRules`.

| Mod | Rotalar | Gerekçe |
| --- | --- | --- |
| **SSR** (11) | `/`, `/kategori/**`, `/urun/**`, `/arama`, `/marka/**`, `/markalar`, `/kampanyalar`, `/kampanyalar/**`, `/outlet`, `/magazalar`, `/kisiye-ozel` | Herkese açık vitrin sayfaları: **SEO** (başlık, açıklama, Open Graph, JSON-LD ürün/breadcrumb verisi HTML'de hazır), hızlı ilk boyama, fiyat/stok gibi **sık değişen** veri her istekte güncel. Filtreler URL'de tutulduğu için filtrelenmiş liste de sunucuda render edilir ve paylaşılabilir. |
| **SSG** (14) | `/hakkimizda`, `/sss`, `/iletisim`, `/gizlilik-politikasi`, `/iade-ve-degisim`, `/kullanim-kosullari`, `/hediye-karti`, `/kargo-takip`, `/bilgi/[slug]` (6 sayfa) | İçeriği **nadiren değişen** bilgilendirme sayfaları: build sırasında bir kez üretilir, CDN'den anında sunulur, sunucu maliyeti yoktur. SSS verisi build sırasında API'den çekilip HTML'e gömülür. Kargo takip formu statiktir, sorgu tarayıcıda yapılır. |
| **CSR** (`ssr: false`) | `/sepet`, `/odeme/**`, `/siparis-onay/**`, `/hesabim/**`, `/giris`, `/kayit`, `/sifremi-unuttum` | **Kullanıcıya özel** ve giriş gerektiren sayfalar: veri tarayıcıdaki oturuma (Firebase Auth / localStorage) bağlı, SEO gerekmez, arama motorunun görmemesi gerekir. Sunucuda kişisel veri işlenmez, hidrasyon uyuşmazlığı riski yoktur. |

Ek olarak 404 sayfası (`pages/[...slug].vue`) SSR'da gerçek **HTTP 404** döner; beklenmeyen hatalar `error.vue` ile gösterilir.

## 6. Sayfa ve pencere listesi

| # | Sayfa | Rota | Render | Not |
| --- | --- | --- | --- | --- |
| 1 | Ana sayfa | `/` | SSR | Hero slider, ürün kaydırıcıları, forma kişiselleştirici, koleksiyonlar, sporcular |
| 2 | Kategori listeleme | `/kategori/[...slug]` | SSR | İç içe dinamik rota (`/kategori/erkek/futbol/forma`), filtre/sıralama/sayfalama URL'de |
| 3 | Arama sonuçları | `/arama?q=` | SSR | Anlık öneri paneli + sonuç sayfası |
| 4 | Ürün detay | `/urun/[slug]` | SSR | Galeri + büyütme, beden/renk varyantı, isim-numara, yorumlar, benzer ürünler, JSON-LD |
| 5 | Marka sayfası | `/marka/[slug]` | SSR | + `/markalar` listesi |
| 6 | Kampanyalar | `/kampanyalar`, `/kampanyalar/[slug]` | SSR | Kampanya detayında ilgili ürünler |
| 7 | Outlet | `/outlet` | SSR | İndirim oranına göre sıralı |
| 8 | Kişiye özel ürünler | `/kisiye-ozel` | SSR | Canlı forma önizleme |
| 9 | Mağazalar | `/magazalar?sehir=` | SSR | Şematik harita + şehir filtresi |
| 10 | Sepet | `/sepet` | CSR | Kupon, kampanya indirimi, ücretsiz kargo ilerlemesi, "Geri Al" |
| 11 | Ödeme (3 adım) | `/odeme/adres` → `/odeme/kargo` → `/odeme/odeme-yontemi` | CSR | İç içe rotalar, adım koruması (middleware) |
| 12 | Sipariş onayı | `/siparis-onay/[id]` | CSR | Firestore'dan okunur |
| 13 | Giriş / Kayıt / Şifre sıfırlama | `/giris`, `/kayit`, `/sifremi-unuttum` | CSR | `guest` middleware |
| 14 | Profil | `/hesabim` | CSR | Firestore `users` |
| 15 | Siparişlerim (liste + detay) | `/hesabim/siparislerim`, `/hesabim/siparislerim/[id]` | CSR | İç içe dinamik rota |
| 16 | Adreslerim | `/hesabim/adreslerim` | CSR | Ekle/düzenle (pencere), sil, varsayılan yap |
| 17 | Favorilerim | `/hesabim/favorilerim` | CSR | Kimlikler Firestore'da, ürünler API'den |
| 18 | Değerlendirmelerim | `/hesabim/yorumlarim` | CSR | |
| 19 | Hakkımızda, SSS, İletişim | `/hakkimizda`, `/sss`, `/iletisim` | SSG | SSS'de kategori + arama, iletişimde doğrulamalı form |
| 20 | Gizlilik, İade, Kullanım koşulları | `/gizlilik-politikasi`, `/iade-ve-degisim`, `/kullanim-kosullari` | SSG | |
| 21 | Bilgi sayfaları | `/bilgi/[slug]` (6 adet) | SSG | Dinamik rota, build'de üretilir |
| 22 | Hediye kartı, Kargo takip | `/hediye-karti`, `/kargo-takip` | SSG | Hediye kartı sepete eklenir, ödeme akışından geçer; kod ödemeden sonra üretilir. Kargo takibi simülasyon |
| 23 | 404 | `/*` (eşleşmeyen) | SSR | HTTP 404 |
| 24 | Genel hata | `error.vue` | — | API kapalıysa / beklenmeyen hata |

**Pencereler (modal/çekmece):** mini sepet çekmecesi, mobil menü, mobil filtre paneli, adres ekle/düzenle,
giriş/üye ol penceresi, hızlı ürün önizleme, beden tablosu, anlık arama paneli, onay penceresi, toast bildirimleri,
çerez bildirimi. Hepsinde odak tuzağı, `Esc` ile kapatma ve kaydırma kilidi vardır.

**Doğrulamalı formlar:** giriş, kayıt, adres, ödeme (Luhn, son kullanma, CVV), profil, şifre sıfırlama, iletişim,
yorum, kupon, forma kişiselleştirme, kargo takip, hediye kartı.

**Öne çıkan iş kuralları (simülasyon ama tutarlı):**
- **Hediye kartı:** tasarlanan kart sepete eklenir ve normal ödeme akışından geçer (yalnızca hediye kartı varsa
  kargo adımı atlanır, kargo ücreti alınmaz). Kart kodu (`FNR-XXXX-XXXX-XXXX`) **ancak ödeme tamamlanınca**
  üretilir; sipariş onayında ve Siparişlerim'de görünür. Kod, ödeme adımındaki "Hediye kartı ile öde" alanına
  girilerek kullanılır; bakiye düşer, kalan tutar kartla/havaleyle ödenir. Hediye kartına kupon ve kampanya
  uygulanmaz, hediye kartıyla hediye kartı alınamaz.
- **Kuponlar:** `FENER10` (500 TL üzeri %10), `HOSGELDIN150` (1.000 TL üzeri, **yalnızca ilk sipariş** — giriş
  yapılmış hesapta siparişte tekrar denetlenir). Sepet alt sınırın altına düşerse indirim kalkar ve uyarı gösterilir.
- **Sipariş:** "Siparişi Tamamla"ya art arda basmak ikinci sipariş oluşturmaz; giriş sonrası yönlendirme yalnızca
  site içi adrese yapılır (açık yönlendirme engeli).

## 7. Express katalog API'si

`server-api/` — öğrenci tarafından yazılmış Express 5 uygulaması (json-server **kullanılmadı**).
Veri: `server-api/data/*.json` (**123 ürün, 47 kategori, 9 marka**, 5 kampanya, 10 mağaza, 12 SSS).

Tüm yanıtlar tiplidir (`types/api.ts`):

```jsonc
{ "success": true,  "data": { ... } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": { "page": "..." } } }
```

Hata kodları: `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `INTERNAL_ERROR` (500). CORS izinli origin listesi `.env` ile ayarlanır.

| # | Uç nokta | Açıklama |
| --- | --- | --- |
| 1 | `GET /api/health` | Sağlık kontrolü |
| 2 | `GET /api/products` | **Filtre** (`category, brand, gender, size, color, minPrice, maxPrice, onSale, campaign, tag, branch, customizable, q, ids`), **sıralama** (`sort`), **sayfalama** (`page, limit`) + disjunctive facet'ler |
| 3 | `GET /api/products/:slug` | Ürün detayı |
| 4 | `GET /api/products/:slug/related` | Benzer ürünler |
| 5 | `GET /api/categories` (`?tree=true`) | Kategori listesi / ağacı |
| 6 | `GET /api/categories/resolve?path=` | Kategori yolu çözümleme + breadcrumb |
| 7 | `GET /api/categories/:slug` | Kategori detayı |
| 8 | `GET /api/brands`, `GET /api/brands/:slug` | Markalar |
| 9 | `GET /api/campaigns` (`?active=true`), `GET /api/campaigns/:slug` | Kampanyalar |
| 10 | `GET /api/home` | Ana sayfa toplu verisi |
| 11 | `GET /api/banners?placement=` | Banner'lar |
| 12 | `GET /api/search?q=` | Arama (**filtre + sıralama + sayfalama**) |
| 13 | `GET /api/search/suggestions?q=` | Anlık arama önerileri |
| 14 | `GET /api/collections`, `GET /api/players?branch=` | Koleksiyonlar, sporcular |
| 15 | `GET /api/stores?city=&q=` | Mağazalar (filtreli) |
| 16 | `GET /api/faq?category=` | SSS |
| 17 | `GET /api/shipping-options` | Kargo seçenekleri |
| 18 | `GET /api/coupons/:code` | Kupon doğrulama |
| 19 | `GET /api/shipments/:trackingNo` | Kargo takibi (simülasyon) |

Toplam **21 GET** uç noktası. `API_DELAY_MS=600` ile yapay gecikme verilerek yükleme durumları gözlenebilir.

## 8. Firebase (Auth + Firestore)

Uygulama iki modda çalışır (aynı `AuthService` / `UserDataService` arayüzü, `types/services.ts`):

| Mod | Ne zaman | Veri |
| --- | --- | --- |
| **Firebase** | `.env`'de `NUXT_PUBLIC_FIREBASE_API_KEY` ve `..._PROJECT_ID` dolu | Firebase Authentication + Cloud Firestore |
| **Yerel demo** | Anahtar yok | Tarayıcı `localStorage` (şifreler SHA-256 ile özetlenir) |

Firebase SDK yalnızca `plugins/firebase.client.ts` içinde, **dinamik import** ile ve yalnızca Firebase modunda yüklenir.

**Firestore koleksiyonları (7):** `users`, `carts`, `favorites`, `addresses`, `orders`, `reviews`, `giftCards`.

**Güvenlik kuralları (`firestore.rules`):** her kullanıcı yalnızca kendi belgelerine erişir (`request.auth.uid`
eşleşmesi), alan tipleri/uzunlukları doğrulanır, siparişler istemciden yalnızca `received` durumunda
oluşturulabilir ve sonradan değiştirilemez, ödeme bilgisinde yalnızca `method/cardBrand/installments` kabul edilir
(kart numarası/CVV reddedilir), ürün yorumları herkese açık okunur, hediye kartı belgeleri yalnızca kodu bilen
tarafından tek tek okunabilir (listeleme kapalı), yalnızca satın alan kişinin siparişine bağlı oluşturulabilir ve
bakiyesi yalnızca azalabilir; tanımsız her yol kapalıdır.

**Kurulum:**

1. Firebase Console'da proje oluşturun → Authentication > **E-posta/Şifre**'yi açın → Firestore Database oluşturun.
2. Proje Ayarları > Web uygulaması yapılandırmasını `.env`'deki `NUXT_PUBLIC_FIREBASE_*` alanlarına yazın.
3. Kuralları yayınlayın: `npx firebase-tools deploy --only firestore:rules` (veya konsolda kopyala-yapıştır).
4. `.env`'de `SEED_USER_PASSWORD` belirleyip test kullanıcısı + örnek siparişi yükleyin: `npm run seed:firebase`.
5. Emülatörle denemek için: `npx firebase-tools emulators:start` ve `.env`'de `NUXT_PUBLIC_FIREBASE_USE_EMULATOR=true`.

Bileşik indeks gerekmez: sorgular tek alan filtresiyle (`where('userId', '==', uid)`) yapılır, sıralama istemcide uygulanır.

## 9. Atomic Design

| Katman | Sayı | Kural (denetlendi) |
| --- | --- | --- |
| Atom | 19 | Başka bileşen içe aktarmaz, store/API kullanmaz |
| Molecule | 38 | Yalnızca atom kullanır, yalnızca prop/emit/slot; store yok. İç içe molecule gerekirse **slot** ile verilir |
| Organism | 38 | Atom + molecule + composable + store kullanabilir |
| Template (layout) | 5 | Yalnızca yerleşim + slot, veri çekmez |
| Page | 38 dosya | `useAsyncData` ile veri çeker, `definePageMeta`, SEO |

Bağımlılık yönü yalnızca yukarı doğrudur; kurallar `AGENTS.md`'de yazılıdır. Tek istisna `useLocale()`'dur
(her katmanda kullanılabilir; yalnızca dil durumunu okur).

## 10. Gereksinim karşılama tablosu

| Gereksinim | Asgari | Projede |
| --- | --- | --- |
| Sayfa | 15 | 24 sayfa türü (38 sayfa dosyası, 40+ rota) |
| Composable | 6 | 16 |
| Middleware | 3 | 4 (`auth`, `guest`, `cart-not-empty`, `checkout-step`) |
| Dinamik / iç içe rota | 4 | 8 dinamik (`kategori/[...slug]`, `urun/[slug]`, `marka/[slug]`, `kampanyalar/[slug]`, `bilgi/[slug]`, `siparis-onay/[id]`, `hesabim/siparislerim/[id]`, `[...slug]`) + 2 iç içe grup (`/odeme/*`, `/hesabim/*`) |
| TypeScript tip | 12 | 87 dışa aktarılan tip/arayüz (`types/`) |
| Atom / Molecule / Organism / Layout | 15 / 12 / 8 / 4 | 19 / 38 / 38 / 5 |
| SSR / SSG / CSR | 6 / 4 / 2 | 11 / 14 / 9 rota kuralı |
| Express GET uç noktası | 12 (2'si filtre/sıralama/sayfalama) | 21 (`/products`, `/search`, `/stores`, `/faq`...) |
| Veri | 100 ürün, 10 kategori, 8 marka | 123 ürün, 47 kategori, 9 marka |
| Firestore koleksiyonu | 4 | 7 + güvenlik kuralları + seed betiği |
| Pinia store | auth, cart, favorites, catalog, ui | + checkout, account |
| Doğrulamalı form | 4 (giriş, kayıt, adres, ödeme) | 12 |
| Responsive kırılım | 3 | 1024 / 768 / 600 px (+ 1280 kapsayıcı) |
| Commit | 50 | 55+ anlamlı commit |
| SEO | `useSeoMeta` + OG | `usePageSeo` (başlık, açıklama, OG, Twitter, canonical, robots) + JSON-LD |
| Yükleme / hata / boş durum | ✓ | `AppSkeleton`, `ErrorState`, `EmptyState` her veri bölümünde |
| `nuxt build` / `nuxt generate` | ✓ | Her ikisi de temiz kurulumda doğrulandı |

## 11. Bonuslar

- **Vitest birim testleri:** 132 test, 13 dosya — fiyat/kampanya/kupon hesabı, doğrulayıcılar, biçimlendirme,
  form doğrulama, URL filtre senkronu, i18n anahtar eşitliği, katalog veri bütünlüğü, filtre/facet mantığı,
  **supertest** ile API uç noktaları, Pinia sepet/favori store'ları ve **@nuxt/test-utils** ile bileşen testleri.
- **Lighthouse (performans ≥ 80):** üretim derlemesinde (`npm run build && npm run start`) ölçüldü. Raporlar: `docs/lighthouse/`.

  | Sayfa | Masaüstü Perf. | Mobil Perf.* | Erişilebilirlik | En iyi uygulamalar |
  | --- | --- | --- | --- | --- |
  | Ana sayfa | 98 | 68–80 | 100 | 100 |
  | Kategori | 97–99 | 67–88 | 100 | 100 |
  | Ürün detay | 98 | 73–88 | 100 | 100 |
  | SSS (SSG) | 98 | 79–87 | 100 | 100 |
  | Mağazalar | 98–99 | 79–80 | 96–100 | 100 |

  \*Mobil ölçüm Lighthouse'un yavaş 4G + 4x CPU simülasyonudur ve aynı sayfada bile çalıştırmalar arasında
  ±10 puana kadar oynar (son ölçümler 21 Aralık 2026). Masaüstünde tüm sayfalar ≥ 97; mobilde ≥ 80 her
  ölçümde tutmuyor — bu bonus maddesi için masaüstü sonucu ve aralık birlikte gösterilmelidir.
  Yerel sunucu HTTP/1.1 olduğu için gerçek bir HTTP/2 barındırmada sonuç daha yüksektir. SEO puanı (66–69)
  **bilerek** düşüktür: klon site olduğu için `noindex` ve `robots.txt Disallow` uygulanır (`NUXT_PUBLIC_NOINDEX=false` ile kalkar).

  Yapılan optimizasyonlar: SSR HTML'i için brotli/gzip sıkıştırma, statik dosyaların önceden sıkıştırılması,
  Firebase SDK'nın (590 KB) önceden getirilmemesi, global pencerelerin ilk açılışta yüklenmesi, ekran dışı
  bölümlerde **gecikmeli hydration** (`hydrate-on-visible`), satır içi stil varken render'ı engellemeyen CSS,
  LCP görsellerinin önceden yüklenmesi, küçük JS parçalarının birleştirilmesi, kendi barındırılan fontlar.
- **Erişilebilirlik:** "İçeriğe geç" bağlantısı, tüm pencerelerde odak tuzağı + `Esc`, `aria-*` etiketleri,
  canlı bölgeler (`aria-live`), klavye ile kullanılabilir radyo/kart seçimleri, WCAG AA kontrast (#6f6f6f metin grisi),
  mantıklı başlık hiyerarşisi, `prefers-reduced-motion` desteği, form hatalarının `aria-describedby` ile bağlanması.
- **Çoklu dil (i18n):** Türkçe / İngilizce — sitenin **tamamı** çevrilir:
  - Arayüz metinleri: tip güvenli mesaj anahtarları (`locales/tr.ts`, `en.ts`; eksik anahtar derleme hatası verir).
  - Katalog içeriği: ürün adları, açıklamalar, renkler, rozetler, kategoriler, markalar, kampanyalar, banner'lar,
    koleksiyonlar, SSS, mağaza saatleri, kargo seçenekleri. Her veri kaydında `i18n.en` alanı var; Express API
    isteğin `?lang=en` parametresine göre (AsyncLocalStorage ile istek bazında) birleştirip döndürür. `useApi` bu
    parametreyi her isteğe otomatik ekler.
  - Menü/footer etiketleri (`locales/phrases.ts`), bilgilendirme sayfaları (`content/info-pages.en.ts`),
    beden etiketleri (`5-6 Yaş` → `5-6 yrs`, `utils/sizes.ts`) ve banner/koleksiyon görsellerindeki yazılar (`*.en.svg`).
  - Dil değişince veriler yeni dilde yeniden çekilir, sepet ve "son gezdiklerin" metinleri güncellenir.
    SSG sayfalarında dil, gecikmeli hydrate edilen bölümler (footer, mega menü) önce hydrate edildikten sonra
    değiştirilir (`composables/useLocaleLazy.ts`) — böylece hidrasyon uyuşmazlığı oluşmaz.
  - Çerezle hatırlanır, SSR'da doğru dilde render edilir, fiyat/tarih biçimi dile göre değişir.
  - Testler: menüdeki her etiketin ve her bilgilendirme sayfasının İngilizcesi olduğu, API'nin İngilizce yanıtında
    Türkçe metin kalmadığı otomatik denetlenir.
- **Karanlık tema:** sistem tercihine uyar, elle değiştirilebilir, ilk boyamadan önce uygulanır (yanıp sönme yok).

  ![Mobil karanlık tema](docs/ekran-goruntuleri/09-mobil-karanlik.jpg)

- **Canlı yayın (deploy) hazırlığı:** `render.yaml` (Render Blueprint: API + Nuxt SSR iki servis) hazır.
  Yayına almak öğrencinin hesabıyla yapılır; adımlar: Render > New > Blueprint > depoyu seç > Firebase değişkenlerini gir.

## 12. Bilinen eksikler ve sınırlamalar

- Ödeme, kargo ve stok düşümü **simülasyondur**; gerçek ödeme altyapısı yoktur.
- Hediye kartı akışı uçtan uca çalışır (sepete ekle → öde → kod siparişte görünür → başka siparişte kodla öde,
  bakiye düşer), ancak kodu istemci üretir. Gerçek bir sistemde kod, ödeme onayından sonra sunucuda
  (Cloud Functions) üretilmeli; hediye kartı ile hediye kartı satın alınamaz kuralı da sunucuda uygulanmalıdır.
- Sipariş tutarı istemcide hesaplanır; gerçek bir sistemde sunucuda (ör. Cloud Functions) yeniden hesaplanmalıdır.
- Özel isimler (marka adları, kurgusal oyuncu ve mağaza/semt adları) ile kullanıcının yazdığı içerik (yorumlar,
  adres başlıkları, forma üzerindeki isim) çevrilmez. Geliştiriciye yönelik API hata mesajları Türkçedir;
  arayüz bunları kullanıcıya kendi çeviri anahtarlarıyla gösterir.
- Firebase modu, bu ortamda Google sunucularına erişilemediği için **gerçek bir projeyle uçtan uca denenmedi**;
  kod Firebase modüler SDK API'sine göre yazıldı ve tip denetiminden geçti, yerel demo modu ise uçtan uca test edildi.
  Teslimden önce kendi Firebase projenizle bir kez denenmelidir (bkz. 8. bölüm).
- `nuxt generate` çıktısında yalnızca SSG sayfaları statik HTML'dir; SSR sayfaları `200.html` ile istemcide render
  edilir. Tam SSR için `npm run build && npm run start` kullanılmalıdır.
- `npm run dev` terminalinde görülebilen `Failed to resolve import "#app-manifest"` satırı Nuxt 3.21 + Vite 7'nin
  bilinen bir geliştirme modu uyarısıdır; derlemeyi ve tarayıcıyı etkilemez.
- Mağaza haritası şematiktir (kaba Türkiye silueti); gerçek harita servisi kullanılmamıştır.

## 13. Yapay zeka kullanımı

Bu projede yapay zeka (Claude) **açıkça** kullanılmıştır. Ajanın uyduğu kurallar `AGENTS.md`'de, oturum
günlüğü (istemler, kararlar, yakalanan hatalar ve düzeltmeler) `AI-LOG.md`'de, değerlendirme ise `RAPOR.md`'dedir.
Commit'lerde `Co-authored-by: Claude` satırı bulunur.
