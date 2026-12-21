# Teslim Öncesi Kontrol Listesi — Fener Store

Gereksinim belgesinin ekindeki listenin madde madde durumu (21 Aralık 2026). ✅ tamam · ⚠️ kısmen / dikkat · 👤 öğrencinin yapması gereken.

| # | Madde | Durum | Kanıt / not |
| --- | --- | --- | --- |
| 1 | Hedef site öğretim üyesi tarafından onaylandı | 👤 | Onay öğrenciye ait. |
| 2 | `pages/` altında ≥ 15 sayfa ve hedef sitenin tüm sayfaları | ✅ | 38 `.vue` sayfa dosyası; liste README §6. |
| 3 | ≥ 4 layout | ✅ | 5: default, info, auth, checkout, account. |
| 4 | ≥ 15 atom, 12 molecule, 8 organism; bağımlılık yönü doğru | ✅ | 19 / 38 / 38. Otomatik tarama: atom/molecule üst katman bileşeni, store veya API kullanmıyor. |
| 5 | ≥ 5 Pinia store, ≥ 6 composable | ✅ | 7 store, 18 composable. |
| 6 | ≥ 3 middleware, ≥ 4 dinamik/iç içe rota | ✅ | 4 middleware (auth, guest, cart-not-empty, checkout-step); `urun/[slug]`, `kategori/[...slug]`, `marka/[slug]`, `kampanyalar/[slug]`, `bilgi/[slug]`, `hesabim/siparislerim/[id]`, `siparis-onay/[id]`, iç içe `hesabim/*`, `odeme/*`. |
| 7 | routeRules ile SSR (6), SSG (4), CSR (2) | ✅ | SSR 11, SSG 14, CSR 9 — `nuxt.config.ts`, gerekçeler README §5. |
| 8 | `nuxt build` ve `nuxt generate` hatasız; konsolda hidrasyon hatası yok | ✅ | İkisi de temiz klondan çalıştırıldı. 22 sayfa × 3 ekran genişliği aşağı kaydırılarak açıldı, Türkçe/İngilizce ve dil değiştirme senaryolarıyla birlikte konsol temiz. |
| 9 | TypeScript strict, açık `any` yok | ✅ | `strict: true` (+ `noUncheckedIndexedAccess`); kodda `any` yok; `npm run typecheck` temiz. |
| 10 | Express API ≥ 12 uç; filtre/sıralama/sayfalama | ✅ | 22 GET ucu; `/api/products` ve `/api/search` filtre + sıralama + sayfalama; `?lang=en` içerik dili. |
| 11 | Firebase Auth + Firestore (≥ 4 koleksiyon) çalışıyor; güvenlik kuralları | ⚠️ 👤 | 7 koleksiyon ve `firestore.rules` hazır; yerel demo modu uçtan uca, Auth servisi resmî emülatörle test edildi. **Firestore ve kurallar gerçek projede denenmedi** (çalışma ortamı Google'a erişemiyor) — öğrencinin kendi projesiyle bir kez denemesi gerekir (README §8). |
| 12 | Modal ve çekmeceler çalışıyor | ✅ | Mini sepet, hızlı önizleme, mobil filtre paneli, mobil menü, adres penceresi, giriş penceresi otomatik testte açıldı. |
| 13 | Mobil, tablet, masaüstü kontrol edildi | ✅ | 390 / 820 / 1440 px'te 22 sayfa: yatay taşma yok (bulunan tek taşma — ürün sayfası yorum başlığı — düzeltildi). |
| 14 | Gizli anahtar repoda yok; `.env.example` var | ✅ | `.env` gitignore'da; depo taramasında anahtar yok. |
| 15 | AGENTS.md ve AI-LOG.md dolduruldu | ✅ | AI-LOG'da 21 kayıt (≥ 10). Öğrencinin kendi notları için ayrı bölüm var — 👤 doldurulmalı. |
| 16 | README, demo videosu, kısa rapor | ⚠️ 👤 | README ✅. `RAPOR.md` taslak (≤ 2 sayfa) — 👤 kendi cümlelerinizle gözden geçirin. Demo videosu (belgede 3–5 dk) 👤 henüz yok. |
| 17 | ≥ 50 anlamlı commit | ✅ | 70+ commit, konu bazlı mesajlar. |
| 18 | Projenin her bölümünü açıklayabiliyorum | 👤 | Savunma hazırlığı öğrenciye ait; AGENTS.md ve README mimari özetini verir. |

## Bonuslar

| Bonus | Durum |
| --- | --- |
| Vitest birim testleri | ✅ 132 test, 13 dosya |
| Lighthouse ≥ 80 | ⚠️ Masaüstü tüm sayfalarda 97–99. Mobil (yavaş 4G + 4x CPU simülasyonu) ölçümden ölçüme 67–88 arası değişiyor; ≥ 80 her ölçümde tutmuyor. |
| Erişilebilirlik | ✅ Lighthouse erişilebilirlik 100 (ana sayfa, kategori, ürün, SSS) |
| Canlı yayın (deploy) | 👤 `render.yaml` hazır; yayına alma öğrencinin hesabıyla yapılır |
| Çoklu dil (i18n) | ✅ Sitenin tamamı Türkçe / İngilizce |
| Karanlık tema | ✅ |

## Son turda düzeltilen hatalar

Hediye kartının ödemesiz kod vermesi, çift tıklamada iki sipariş, "ilk siparişe özel" kuponun herkese uygulanması,
açık yönlendirme, varsayılan adres silinince varsayılansız kalma, yorum özetinin ürün kartıyla çelişmesi ve
ürün başına sınırsız yorum, kuponun sessizce düşmesi, mobil yatay taşma. Ayrıntılar: `AI-LOG.md` kayıt 18.
