# AI-LOG — Yapay Zeka Kullanım Günlüğü

**Araç:** Claude (Anthropic) — dosya, terminal ve tarayıcı araçlarına erişimi olan ajan modunda.
**Kurallar:** Ajan her adımda `AGENTS.md`'ye uydu. Gizli anahtar ajana verilmedi; `.env` depoda yok.
**Tarih:** 20–21 Aralık 2026. Commit'ler öğrencinin adıyla ve `Co-authored-by: Claude` satırıyla atıldı.

Her kayıtta: istem/amaç → yapay zekanın ürettiği → nasıl doğrulandı → yakalanan hata ve düzeltme.

---

### 1. Gereksinim analizi ve hedef site incelemesi
- **İstem (öğrenci):** "Hocanın istediği kriterlere göre bu ödevi yap… bonus puan yerlerini de yapalım." + gereksinim PDF'i.
- **Üretilen:** PDF'ten madde madde gereksinim listesi (sayfa, bileşen, render modu, API, Firebase, test sayıları).
  Hedef site tarayıcıda açılıp renk, yazı boyutu, boşluk gibi **hesaplanmış stiller** ölçüldü (`docs/TASARIM-NOTLARI.md`).
- **Doğrulama/etik:** Siteye otomatik istek atan kod yazılmadı, içerik indirilmedi. Bir Cloudflare doğrulaması çıktığında
  öğrenciden izin istendi; ikinci doğrulamada inceleme bırakıldı (yeterli veri vardı). Çerez penceresi yalnızca görünümden gizlendi, onay verilmedi.

### 2. Proje iskeleti ve ajan kuralları
- **Üretilen:** Nuxt 3.21 + TS strict + Pinia + ESLint iskeleti, `AGENTS.md` (Atomic Design katman tablosu, isimlendirme, yasaklar, doğrulama komutları).
- **Karar:** Bileşenler `pathPrefix: false` ile; tipler tek merkezde (`types/`), Express de aynı tipleri kullanıyor.

### 3. Kurgusal katalog verisi ve SVG görseller
- **Üretilen:** `scripts/generate-data.ts` — tohumlu rastgele üretici: 123 ürün, 47 kategori, 9 kurgusal marka, 5 kampanya,
  her ürüne 3 SVG görsel (ön, arka, detay), oyuncu kartları, mağazalar.
- **Neden:** Gereksinim, hedef sitenin fotoğraflarının kullanılmasını yasaklıyor; ayrıca deterministik veri testleri kolaylaştırıyor.
- **Doğrulama:** `tests/api/data.test.ts` (asgari sayılar, benzersiz slug, marka/kategori/kampanya bağlantıları, görsel dosyaları mevcut).

### 4. Express API — iki hata
- **Üretilen:** 21 GET uç noktası, ortak hata biçimi, parametre doğrulayıcı (`ParamReader`), facet hesaplı ürün listesi.
- **Hata 1 (ajanın hatası):** Bir aşamada yanlışlıkla **boş commit** atıldı. Fark edildi, `git reset --soft` ile geri alınıp
  gerçek dosya gruplarıyla yeniden commit'lendi (sahte commit sayısı şişirilmedi).
- **Hata 2:** Marka sayfasında filtre sayıları yanlıştı (seçili marka, diğer markaların sayısını sıfırlıyordu).
  Düzeltme: **disjunctive faceting** — her facet, kendi boyutu hariç diğer filtrelerle hesaplanıyor.
  Ek not: eski API süreci bayat kodu sunduğu için önce düzeltme "çalışmıyor" sanıldı; `tsx watch` ile yeniden başlatıldı.
- **Doğrulama:** curl ile tüm uçlar; sonra `tests/api/routes.test.ts` (supertest) ve `catalog.test.ts`.

### 5. Temiz `npm install` sorunu
- **Sorun:** Vitest 4 + @nuxt/test-utils kurulurken npm "Cannot read properties of null (reading 'edgesOut')" hatası verdi.
- **Düzeltme:** `.npmrc` içinde `legacy-peer-deps=true`.
- **Doğrulama:** Depo temiz bir klasöre klonlanıp `npm install`, `npm ci`, kilit dosyası olmadan `npm install`, ardından
  `build`, `test`, `lint`, `typecheck` çalıştırıldı — hepsi başarılı (gereksinim: temiz kurulum başarısızsa not 50 ile sınırlanır).

### 6. TypeScript strict hataları
- `useFormValidation`'da `Reactive<T>` üzerinde `keyof T` ile indeksleme `vue-tsc` hatası verdi → hata/dokunma
  haritaları `Record<string, …>` yapıldı, alan adları `Extract<keyof T, string>` ile sınırlandı.
- `noUncheckedIndexedAccess` açıkken `LocationQuery` değerleri `undefined` olabiliyordu → `QueryValue` tipi eklendi.
- `<script setup>` içinde `export interface` yazılmıştı (derlenmez) → tip `types/ui.ts`'e taşındı.
- Kural: açık `any` yok; ESLint `no-explicit-any: error`.

### 7. Hidrasyon güvenliği
- Sepet/favori sayısı gibi tarayıcıya özel durumlar `<ClientOnly>` içinde; localStorage'dan geri yükleme `onNuxtReady`
  ile hidrasyondan **sonra**; tema sınıfı `<head>`'deki küçük betikle ilk boyamadan önce (yanıp sönme yok).
- **Doğrulama:** Playwright + Chrome ile tüm sayfalar açılıp konsol hata/uyarıları toplandı (hidrasyon uyarısı yok).

### 8. Uçtan uca akış testi ve bir Vue uyarısı
- **Yapılan:** Betikle ürün → beden seç → sepete ekle → giriş yap → adres → kargo → ödeme (test kartı) → sipariş onayı →
  hesabım sayfaları akışı tarayıcıda koşuldu, her adımın ekran görüntüsü incelendi.
- **Yakalanan:** `/hesabim` üst rotasında `<NuxtPage />` tek başına kök olduğu için "Transition… non-element root" uyarısı.
  İlk düzeltmede şablona HTML yorumu eklemek de kökü parçaya çevirdi (geliştirme modunda yorumlar korunur);
  yorum betik bloğuna taşındı, uyarı kayboldu.

### 9. Firebase güvenlik kuralları ve seed
- **Üretilen:** `firestore.rules` (sahiplik + alan doğrulama, siparişler yalnızca "received" durumunda oluşturulabilir,
  ödeme alanında kart numarası/CVV kabul edilmez), `firebase.json` (emülatör), `scripts/seed-firebase.ts`.
- **Karar:** Seed betiği yönetici anahtarı yerine istemci SDK'sıyla çalışıyor; bu yüzden kurallara uymak için örnek
  siparişler "received" durumunda yazılıyor.
- **Sınırlama (dürüst not):** Çalışma ortamı Google sunucularına erişemediği için Firebase modu gerçek bir projeyle
  uçtan uca **denenemedi**; yalnızca tip denetimi yapıldı. Yerel demo modu aynı arayüzü uyguladığı için akışlar onunla test edildi.

### 10. Lighthouse — "LCP ölçülemedi" (NO_LCP) hatası
- **Belirti:** Ana sayfada Lighthouse performans puanı hesaplanamıyordu.
- **Kök neden analizi:** Lighthouse izi (trace) incelendi; LCP adayı hiç yoktu ve `PaintTiming::NotifyScroll` olayları
  vardı. Ürün kaydırıcısı iç boşluklu + `scroll-snap` olduğu için tarayıcı yüklemede kendiliğinden **yeniden hizalama
  kaydırması** yapıyor (üstelik `scroll-behavior: smooth`), Chrome bunu kullanıcı kaydırması sayıp LCP'yi durduruyordu.
- **Düzeltme:** `scroll-padding-inline` eklendi, `scroll-behavior: smooth` kaldırıldı. Kural `AGENTS.md`'ye yazıldı.

### 11. Performans optimizasyonu (mobil 51 → 74–88, masaüstü 95 → 97–99)
- Firebase SDK (590 KB) demo modunda da **prefetch** ediliyordu → `build:manifest` kancasıyla kapatıldı.
- SSR HTML'i sıkıştırılmıyordu (yerelde 480 KB fazla aktarım) → Nitro eklentisiyle brotli/gzip, statik dosyalar için `compressPublicAssets`.
- Global pencereler ilk açılışta yükleniyor; ekran dışı bölümler `hydrate-on-visible` ile gecikmeli hydrate ediliyor.
- Satır içi stiller zaten varken bileşen CSS bağlantıları render'ı engelliyordu → engellemeyen bağlantıya çevrildi
  (önce tüm scoped stillerin satır içinde olduğu betikle doğrulandı).
- **Başarısız deneme:** `cssCodeSplit: false` denendi; Nuxt tek CSS dosyasını HTML'e bağlamadığı için istemci tarafı
  bileşenler stilsiz kalabilirdi → geri alındı.

### 12. Karanlık temada boş sayfa (ciddi hata)
- **Belirti:** Karanlık temada sayfa tamamen boş görünüyordu; DOM doluydu ama `html` öğesi `display: none` idi.
- **Kök neden:** Scoped stilde `:global(html.dark) .theme-icon--moon { display: none }` yazılmıştı. Vue, `:global()`'den
  sonraki seçiciyi **atar**; kural `html.dark { display: none }` olarak derlenmişti. (Ajanın yazdığı kod.)
- **Düzeltme:** `html.dark .x` yazımı (scoped özniteliği son seçiciye eklenir) + `tests/unit/scoped-styles.test.ts`
  regresyon testi (düzeltme öncesi kodda testin kırıldığı doğrulandı).

### 13. CSS yükleme sırasına bağlı kart boşluğu
- **Belirti:** Parça birleştirme sonrası ürün kartlarında görselin altında büyük boşluk.
- **Kök neden:** Hover görseline verilen `position: absolute`, `AppImage`'in `position: relative` kuralıyla aynı
  özgüllükteydi; hangisinin kazandığı CSS dosyalarının sırasına bağlıydı.
- **Düzeltme:** Atom kök kuralları `:where()` ile düşük özgüllüğe alındı, `AppImage` kökünden `position` kaldırıldı. Kural `AGENTS.md`'ye eklendi.

### 14. Erişilebilirlik denetimi
- Lighthouse/axe: `#9f9f9f` metin grisi 2.6:1 kontrasttaydı → `#6f6f6f` (≈5:1); başlık sırası atlamaları
  (h1 → h3) düzeltildi (görünmez h2'ler, akordeon başlık seviyesi prop'u); dekoratif tekrar başlıkları sözde-öğeye
  taşındı; koleksiyon görsellerinin gereksiz alt metni kaldırıldı. Sonuç: erişilebilirlik 95–100.

### 15. Etik düzeltme — metin benzerliği
- 404 sayfası ilk hâlinde hedef sitenin cümlesine çok yakın bir metin içeriyordu; özgün bir cümleyle değiştirildi.
  Bilgilendirme sayfalarının tüm metinleri bu proje için yazıldı ve "örnek içeriktir" notu taşıyor.

### 16. Son tarama: bozuk hata sayfası ve bir hidrasyon uyuşmazlığı
- **Yöntem:** Üretim derlemesinde 36 rota (giriş gerektirenler dahil) tarayıcıyla tek tek açıldı, HTTP durum kodları ve
  konsol çıktısı toplandı; ayrıca sayfalar aşağı kaydırılarak gecikmeli hydrate edilen bölümler de tetiklendi.
- **Hata 1:** Olmayan bir ürün (`/urun/olmayan-urun`) tarayıcıda açılmıyordu. Nuxt hata sayfasını iç bir istekle
  (`/__nuxt_error`) üretip metin olarak kopyalıyor; sıkıştırma eklentisi bu iç yanıtı da sıkıştırdığı için gövde bozuluyordu.
  Düzeltme: hata render'ı sıkıştırılmıyor. Ayrıca Türkçe karakterli `statusMessage` HTTP durum satırını bozuyordu →
  durum satırı ASCII (`Not Found`), Türkçe açıklama `message` alanında.
- **Hata 2:** `/kisiye-ozel`'de "Hydration completed but contains mismatches". Geliştirme modunda ayrıntı okundu:
  yalnızca istemcide yüklenen forma listesi, hidrasyon sırasında "Yükleniyor..." yazısı gösterirken sunucu "Forma seçin"
  yazmıştı. Düzeltme: yer tutucu, bileşen tarayıcıya bağlandıktan (`onMounted`) sonra değişiyor.

### 17. Tam İngilizce desteği (öğrenci geri bildirimi)
- **Öğrencinin tespiti:** dil İngilizceye alınınca kategori sayfasında yalnızca arayüz yazıları değişiyor, ürün adları,
  kategoriler, rozetler, menü ve footer Türkçe kalıyordu. İlk sürümde ajan bunu "bilinen eksik" olarak bırakmıştı;
  öğrenci hocanın kriterinin sitenin tamamını kapsadığını belirtti.
- **Çözüm:** veri üretim betiği her kayda `i18n.en` ekliyor (`scripts/data/en.ts` sözlükleri; eksik çeviride betik hata
  veriyor); API dili istek bazında seçiyor; ön yüz her isteğe `lang` ekliyor ve dil değişince veriyi yeniliyor;
  menü, bilgilendirme sayfaları, bedenler ve görsel içi yazılar da çevrildi.
- **Ajanın kendi hatası:** ilk denemede tembel hydrate edilen bileşenler dil değişiminden sonra hydrate olunca
  "Hydration completed but contains mismatches" oluştu; ayrıca zorlama ve görünürlük aynı anda tetiklenince bir
  bileşen iki kez hydrate ediliyordu. Geliştirme modunda `[Vue warn]` ayrıntıları okunarak bulundu ve
  `useLocaleLazy` ile düzeltildi (tek seferlik hidrasyon + dil değişmeden önce zorla hidrasyon).
- **Doğrulama:** üretim derlemesinde ~30 sayfa İngilizce açılıp aşağı kaydırıldı; sayfa metninde özel isimler dışında
  Türkçe karakterli satır kalmadı, konsol temiz. Sepete Türkçe eklenen ürünün adı dil değişince İngilizceye döndü.

### 18. Hediye kartı hatası ve iş kuralı taraması (öğrenci geri bildirimi)
- **Öğrencinin tespiti:** hediye kartı sayfası, ödeme yapılmadan kart kodu veriyordu. İlk sürümde ajan sayfayı
  "önizleme simülasyonu" olarak yazmış, satın alma mantığını hiç kurmamıştı — "çalışıyor görünen" ama iş kuralı
  yanlış bir özellik. Öğrenci ayrıca benzer hataların taranmasını istedi.
- **Düzeltme:** hediye kartı sepet satırı oldu; kod yalnızca `placeOrder` içinde, sipariş kaydıyla birlikte
  üretiliyor. Ödeme adımına kodla ödeme eklendi (Firestore'da transaction ile bakiye düşümü, `giftCards`
  koleksiyonu ve kuralları). Saf hesap `utils/pricing.ts`'de: kupon/kampanya hediye kartına uygulanmaz,
  yalnızca dijital ürün varsa kargo alınmaz.
- **Taramada bulunan diğer hatalar:** (1) "Siparişi Tamamla"ya 3D Secure beklemesi sırasında tekrar basılırsa
  iki sipariş oluşuyordu; (2) "yalnızca ilk siparişe" yazan HOSGELDIN150 herkese uygulanıyordu; (3) giriş
  sonrası yönlendirme `//kotu.site` gibi adresleri kabul ediyordu (açık yönlendirme); (4) varsayılan adres
  silinince hesapta varsayılan adres kalmıyordu; (5) ürün kartı "4.9 (170)" derken detayda "Henüz yorum yok"
  yazıyordu, aynı kullanıcı aynı ürüne sınırsız yorum yazabiliyordu; (6) kupon uygulandıktan sonra sepet alt
  sınırın altına düşünce indirim sessizce kalkıyordu; (7) mobilde ürün sayfası yorum başlığı yüzünden yatay
  kayıyordu. Hepsi düzeltildi ve birim/uçtan uca testlerle doğrulandı.
- **Marka adı:** öğrencinin isteğiyle site adı "Fener Store" yapıldı (kupon `FENER10`, demo hesap
  `test@fenerstore.dev`). Resmî kulüp mağazası olmadığı notu altbilgi ve Hakkımızda sayfasında netleştirildi.

### 19. Geliştirme modunda `#app-manifest` hatası (öğrencinin terminal çıktısı)
- **Belirti:** `npm run dev:all` çalışıyor, ama terminale tekrar tekrar "Failed to resolve import #app-manifest" yazıyordu.
  Ajan bunu daha önce README'ye "bilinen uyarı" diye yazıp geçmişti; öğrenci çıktıyı paylaşınca kök nedeni düzeltildi.
- **Düzeltme:** `nuxt.config.ts`'e yalnızca geliştirme modunda ve istemci tarafında çalışan küçük bir Vite eklentisi eklendi.

### 20. Teslim öncesi son denetim (gereksinim belgesi yeniden okundu)
- **İstem (öğrenci):** hocanın gruptaki açıklamasını iletti (görseller satılan ürün türüne benzemeli) ve belgenin baştan kontrolünü istedi.
- **Yapılan:** 123 ürün görseli tek sayfada adlarıyla karşılaştırıldı (kategori uyuyor; tayt, pijama takımı ve mini forma seti çizimleri yaklaşık); üretim derlemesinde belgenin
  7. bölümündeki akışlar tarayıcıda koşuldu; `FirebaseAuthService` resmî Auth emülatörüne karşı denendi (kayıt, giriş,
  hatalı şifre, sıfırlama, çıkış). Firestore emülatörü bu ortama indirilemediği için kurallar **hâlâ denenmedi**.
- **Bulunan hatalar:** (1) `seed:firebase` ikinci çalıştırmada başarısız olurdu — kurallar sipariş/yorum güncellemeyi
  yasaklıyor; var olan belgeler artık atlanıyor. (2) Sipariş numarası ve SKU eski mağaza adından kalma `TS` ile başlıyordu → `FS`.
  (3) Demo hesabın "Değerlendirmelerim" sayfası boştu. (4) `AppDivider` atomu hiçbir yerde kullanılmıyordu.
  (5) README'deki bazı sayılar (uç nokta, composable, tip) koda göre eskimişti.

### 21. Gerçek Firebase denemesi (öğrencinin konsol çıktısı)
- Öğrenci kendi Firebase projesini bağladı; örnek veri, giriş, sipariş ve hediye kartıyla ödeme çalıştı. Paylaştığı tarayıcı
  konsolunda iki sorun görüldü:
- **Hidrasyon uyuşmazlığı:** menü tembel hidrasyona girdiği için, sayfa ondan önce değişirse `router-link-active` sınıfı
  sunucudakiyle uyuşmuyordu. Ajanın önceki "konsol temiz" denetimi bu geçişi kapsamıyordu. Rota değişmeden önce menü ve
  footer'ın hidrasyonu tamamlanıyor (`plugins/lazy-hydration.client.ts`); 7 farklı sayfa geçişinde doğrulandı.
- **Port 3002 / 503:** eski sunucu açık kalınca Nuxt 3002'ye geçti ve API'nin CORS listesi yalnızca 3000'e izin verdiği için
  sekmeler 503 verdi. Geliştirme modunda localhost'un her portu kabul ediliyor (üretimde yalnızca listedekiler).
- **Kupon alanı:** hediye kartı kodu yazılınca yalnızca "geçersiz" deniyordu; artık ödeme adımındaki doğru alana yönlendiriyor.

### 22. Test ve kalite
- 135 Vitest testi (birim, API, store, bileşen), ESLint temiz, `vue-tsc` + `tsc` temiz, `nuxt build` ve `nuxt generate` başarılı.
- **Demo videosu çekilirken bulunan hata:** bildirimdeki "Sepete Git" bağlantısı sepet sayfasını açıyor ama mini sepet
  açık kalıyordu. Sayfa değişince çekmece artık kapanıyor (`GlobalOverlays.vue`).

---

## Yapay zekanın yetersiz kaldığı / dikkat edilmesi gereken noktalar

- Ajan bazı hataları **kendisi üretti** ve ancak test/ekran görüntüsü ile yakaladı (karanlık tema, CSS sırası, boş commit).
  Bu yüzden her değişiklikten sonra tarayıcıda görsel kontrol ve otomatik test şarttır.
- Lighthouse mobil puanı çalıştırmadan çalıştırmaya ±5 oynuyor; tek ölçüme güvenilmemeli.
- Ajan gerçek Firebase'e erişemedi; bu denemeyi öğrenci kendi projesinde yaptı.

## Öğrencinin kendi değişiklikleri

- Firebase projesini oluşturdum, güvenlik kurallarını yayınladım, `.env` ile bağlayıp denedim (kod değişikliği yok).
- Hediye kartının ödeme yapılmadan kod verdiğini fark ettim ve düzelttirdim (kayıt 18).
- İngilizce modda birçok metnin Türkçe kaldığını fark ettim ve düzelttirdim (kayıt 17).
- Terminaldeki `#app-manifest` hatasını ve 3002 portundaki 503 sorununu bildirdim, düzelttirdim (kayıt 19 ve 21).
- Mağaza adının "Fener Store" olmasına karar verdim (kayıt 18).
