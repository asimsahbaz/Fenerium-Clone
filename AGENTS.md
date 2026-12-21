# AGENTS.md — Yapay Zeka Ajanı Kural Dosyası

Bu dosya, bu depoda çalışan her kodlama ajanı (Claude Code, Cursor, Copilot, Codex vb.) için
bağlayıcı kurallardır. Ajan, bir göreve başlamadan önce bu dosyayı okur ve kurallara uymayan
kod üretmez. Kurallar ile görev çelişirse ajan durur ve öğrenciye sorar.

## 1. Proje özeti

- **Ne:** fenerium.com ön yüzünün eğitim amaçlı klonu (Web Programlama dönem projesi).
- **Marka:** Arayüzde gerçek marka kullanılmaz. Mağaza adı **"Tribün Store"** (kurgusal).
  Logo, ürün fotoğrafı ve metinler hedef siteden **kopyalanmaz**; görseller
  `scripts/generate-data.ts` ile üretilen SVG'lerdir, ürün verisi örnek veridir.
- **Scraping yasak:** Hedef sitenin API'lerine veya sayfalarına otomatik istek atan kod yazılmaz.

## 2. Teknoloji yığını (değiştirilemez)

| Katman | Teknoloji |
| --- | --- |
| Çatı | Nuxt 3 (`nuxt@3.21.x`), Vue 3 Composition API |
| Dil | TypeScript `strict: true` |
| Durum | Pinia (`@pinia/nuxt`) |
| Katalog verisi | `server-api/` altındaki Express 5 uygulaması + `server-api/data/*.json` |
| Kullanıcı verisi | Firebase Authentication + Cloud Firestore (`plugins/firebase.client.ts`) |
| Test | Vitest (+ `@nuxt/test-utils`, `supertest`) |
| Stil | Düz CSS + CSS değişkenleri (`assets/css/tokens.css`). Tailwind/Bootstrap **eklenmez**. |

Yeni bir npm paketi eklemeden önce öğrenciye sorulur. `json-server` gibi hazır sahte API araçları kullanılmaz.

## 3. Atomic Design kuralları

Klasörler: `components/atoms`, `components/molecules`, `components/organisms`, `layouts/` (template), `pages/`.

| Katman | Yapabilir | Yapamaz |
| --- | --- | --- |
| **Atom** | prop/emit/slot, saf yardımcı fonksiyonlar (`utils/`) | Başka bir **bileşen** içe aktarmak, store'a veya API'ye erişmek |
| **Molecule** | Atomları birleştirmek, prop/emit/slot | Store'a doğrudan erişmek, API çağrısı, molecule/organism içe aktarmak |
| **Organism** | Atom + molecule kullanmak, composable ve store kullanmak | Sayfa/layout içe aktarmak |
| **Template (layout)** | Yerleşim + `<slot />`, organism yerleştirmek | Veri çekmek (`useFetch` vb.) |
| **Page** | `useAsyncData`/`useFetch` ile veri çekmek, organism'leri birleştirmek, `definePageMeta`, SEO | İş mantığını sayfaya gömmek (composable/store'a taşınır) |

- Bağımlılık yönü **yalnızca yukarı**: atom → molecule → organism → layout → page.
- Bir molecule'ün içine başka bir molecule gerekiyorsa **slot** ile dışarıdan verilir
  (ör. `CartItem` içindeki `QuantitySelector`, organism tarafından slot'a konur).
- Bileşenler `pathPrefix: false` ile kaydedilir; isimler benzersiz olmalıdır.
- **İstisna (tüm katmanlar):** `useLocale()` (i18n çeviri + fiyat/tarih biçimi) her katmanda kullanılabilir;
  store veya ağ erişimi yapmaz, yalnızca dil durumunu okur (ör. `AppPrice` fiyatı dile göre yazar).
- Ekranın altında kalan ağır bölümler `Lazy` önekiyle ve `hydrate-on-visible` / `hydrate-on-interaction`
  ile yerleştirilir (gecikmeli hydration). Global pencereler `GlobalOverlays` içinde ilk açıldıklarında yüklenir.

## 4. İsimlendirme

- Atomlar `App` önekiyle başlar: `AppButton.vue`, `AppIcon.vue`.
- Molecule ve organism'ler PascalCase, ne yaptığını anlatan isim: `ProductCard.vue`, `FilterSidebar.vue`.
- Composable: `useXxx.ts` (`useCart`, `useDebounce`). Store: `stores/xxx.ts` içinde `useXxxStore`.
- Rotalar Türkçe ve kebab-case: `/urun/[slug]`, `/hesabim/siparislerim`.
- CSS sınıfları BEM benzeri: `product-card__title`, `product-card--compact`.
- Commit mesajları Conventional Commits, Türkçe açıklama: `feat(cart): kupon kodu desteği`.

## 5. TypeScript kuralları

- `strict: true`, **açık `any` yasak** (`@typescript-eslint/no-explicit-any: error`).
  Bilinmeyen veri için `unknown` + tip daraltma kullanılır.
- Tüm paylaşılan tipler `types/` klasöründedir; hem Nuxt hem Express aynı tipleri kullanır.
- API yanıtları `ApiResponse<T>` ile tiplenir; `useApi()` bu tipi döndürür.
- Bileşen prop'ları `defineProps<{...}>()` ile, emit'ler `defineEmits<{...}>()` ile tiplenir.
- `as` ile zorla tip dönüştürme yalnızca gerekçe yorumuyla yapılır.

## 5.1 CSS kuralları (gerçek hatalardan çıkarıldı)

- Scoped stilde **`:global(html.dark) .x` yazılmaz** — Vue `.x` kısmını atar ve kural `html.dark` için derlenir
  (karanlık temada tüm sayfa gizlenmişti). Doğrusu: `html.dark .x { ... }`. `tests/unit/scoped-styles.test.ts` bunu denetler.
- Atomların kök kuralları `:where(.kok-sinif)` ile yazılır: üst bileşenin verdiği sınıf (konum, genişlik) CSS
  dosyalarının yüklenme sırasından bağımsız olarak kazanır.
- Kaydırmalı listelerde (`scroll-snap`) iç boşluk varsa `scroll-padding` de verilir; aksi hâlde tarayıcı ilk
  yüklemede kendiliğinden kaydırır ve Lighthouse LCP'yi ölçemez.

## 5.2 Çeviri kuralları (i18n)

- Ekranda görünen hiçbir metin koda sabit yazılmaz: arayüz → `t('anahtar')`, menü etiketi → `tp('Türkçe etiket')`
  (`locales/phrases.ts`), beden → `size(...)`. Yeni katalog verisi `scripts/data/en.ts` sözlüğüne de eklenir.
- API'den gelen içerik `useApi` ile çekilir (dil parametresi otomatik eklenir); veri yerelde önbelleğe alınıyorsa dil
  değişiminde `plugins/locale.client.ts` içinde yenilenir.
- Tembel hydrate edilecek bileşen `Lazy... hydrate-on-*` yerine `defineLocaleLazy()` ile tanımlanır (aksi hâlde dil
  değişince hidrasyon uyuşmazlığı olur).

## 6. Render stratejisi

`nuxt.config.ts > routeRules` tek doğruluk kaynağıdır. Yeni sayfa eklenince bu dosyada sınıflandırılır:
- **SSR:** katalog/vitrin sayfaları (ana sayfa, kategori, ürün, arama, marka, kampanya).
- **SSG (prerender):** bilgilendirme sayfaları (hakkımızda, SSS, sözleşmeler...).
- **CSR (`ssr: false`):** sepet, ödeme, hesabım, giriş/kayıt.
- SSR sayfalarında tarayıcıya özel API'ler (`window`, `localStorage`) yalnızca `onMounted`/`import.meta.client`
  içinde kullanılır; hidrasyon uyuşmazlığı oluşturacak kod yazılmaz.

## 7. Yapılmaması gerekenler

- ❌ Options API, `this` kullanımı.
- ❌ Gizli anahtarı koda, commit'e veya ajan istemine koymak (`.env` kullanılır, `.env.example` güncellenir).
- ❌ Gerçek ödeme/kargo/stok entegrasyonu — hepsi simüle edilir. Kart numarası hiçbir yere kaydedilmez.
- ❌ Hedef sitenin logosunu, fotoğraflarını, metinlerini kopyalamak; scraping.
- ❌ Atom/molecule içinde store veya `$fetch` kullanmak.
- ❌ Test edilmemiş kodu commit etmek; tek seferde devasa commit.
- ❌ Uydurma (var olmayan) paket/API kullanmak — emin değilsen dokümana bak veya sor.
- ❌ `console.log` bırakmak (hata durumları `useToast` veya hata ekranı ile gösterilir).

## 8. Doğrulama komutları

Her anlamlı değişiklikten sonra ajan şunları çalıştırır ve hatasız olduğunu doğrular:

```bash
npm run lint        # ESLint (no-explicit-any dahil)
npm run typecheck   # vue-tsc + server tsc
npm run test        # Vitest
npm run build       # nuxt build (API'yi otomatik başlatır)
npm run generate    # nuxt generate (statik çıktı)
```

Her oturumun önemli istemleri ve yapılan düzeltmeler `AI-LOG.md` dosyasına işlenir.
