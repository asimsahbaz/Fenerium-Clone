# Tasarım Notları — Hedef Site İncelemesi

İnceleme tarihi: 20 Aralık 2026. Hedef: https://fenerium.com (masaüstü 1366 px ve mobil 390 px görünümler).
Yöntem: Tarayıcıda sayfaları açıp **hesaplanmış stilleri** (renk, yazı boyutu, boşluk) okumak ve ekran görüntüsü
almak. Otomatik veri toplama (scraping), hedef sitenin API'lerini çağırma veya içerik indirme **yapılmadı**.
Logo, fotoğraf ve metinler alınmadı; yalnızca yerleşim ve ölçüler not edildi.

## 1. Ölçülen tasarım değerleri → `assets/css/tokens.css`

| Öğe | Hedef sitede ölçülen | Klonda |
| --- | --- | --- |
| Ana lacivert | `#1d3075`, koyu ton `#24326d` | `--c-navy`, `--c-navy-700` |
| Vurgu sarısı | `#ffed00`, üst çubuk bağlantısı `#fcec4f` | `--c-yellow`, `--c-yellow-soft` |
| Rozet mavisi ("Sepette %20") | `#366ce0` | `--c-blue` / `--badge` |
| Açık zemin (arama kutusu, bilgi kutuları) | `#f3f5fc` | `--c-blue-50` |
| Footer zemini | `#fbfbfb` | `--c-gray-50` |
| Footer başlığı | `#9f9f9f`, 15 px, 500 | 15 px, 500 — renk erişilebilirlik için `#6f6f6f`'e koyulaştırıldı |
| Footer bağlantıları | 13 px | 13 px |
| Breadcrumb | `#5f5f60`, 12 px | `--text-muted`, `--fs-sm` |
| Filtre başlıkları | `#7a7d8c`, 15 px, 500 | `--c-gray-500` |
| Bölüm başlığı | 24 px, 500, lacivert | `SectionHeading` |
| Ürün kartı | iç boşluk 16 px, köşe 4 px, görsel oranı 3:4 | `ProductCard` |
| Fiyat | 14 px, 500, `#24326d` | `AppPrice` |
| Düğmeler | köşe 4 px | `AppButton` |
| Yazı tipleri | Rubik (gövde), Bebas Neue (vitrin başlıkları) | `@fontsource` ile **kendi sunucumuzdan** (Google Fonts'a istek yok) |

## 2. Yerleşim gözlemleri

- **Üst çubuk:** lacivert, ortada kampanya duyurusu, sağda "Üye Ol" (sarı) — klonda dil ve tema düğmeleri de eklendi.
- **Header:** solda arma + dikey ayraç + yazı logosu, ortada açık mavi zeminli arama kutusu, sağda
  "Kişiye Özel Ürünler", hesap ve sepet simgeleri, hamburger. Kaydırınca yapışkan.
- **Mega menü:** ERKEK, KADIN, ÇOCUK, EV/YAŞAM, AKSESUAR, sarı zeminli OUTLET, KAMPANYALAR, HEDİYE KARTI;
  açılan panelde alt kategori sütunları ve bir tanıtım kutusu.
- **Ana sayfa:** tam genişlik hero slider (büyük Bebas Neue başlık, sarı vurgu, sağda ürün ve fiyat etiketleri),
  ardından "Çok Satan / En Çok Favorilenen / Yeni Eklenen" yatay kaydırıcılar (başlığın yanında soluk tekrar eden
  başlık metni ve ok düğmeleri), forma kişiselleştirme bandı, koleksiyon ve sporcu kartları, marka logoları.
- **Kategori sayfası:** solda akordeon filtreler (kategori, beden, renk, fiyat aralığı, marka, indirimli),
  üstte alt kategori çipleri ve sıralama, 4 sütunlu ürün ızgarası; mobilde filtreler çekmecede.
- **Ürün detay:** solda dikey küçük resimler + büyük görsel, sağda ad, ürün kodu, fiyat kutusu, kampanya rozeti,
  beden kutucukları ("Bedenimi Bul"), renk varyantı, "Numara ve İsim" alanları (+ oyuncu seçimi), sepete ekle,
  altta akordeon açıklamalar, yorumlar ve benzer ürünler.
- **Bilgilendirme sayfaları:** solda bağlantı listesi, sağda başlığın ilk kelimesi kalın büyük başlık ve metin.
- **404:** çok büyük "404" yazısı, kısa açıklama ve anasayfa düğmesi (klonda metin özgün yazıldı).
- **Footer:** ortada arma, dört bağlantı sütunu, e-bülten kutusu, sosyal medya / en yakın mağaza / çalışma saatleri /
  telefon şeridi, en altta telif ve ödeme logoları.

## 3. Hedef site sayfa envanteri ve klondaki karşılıkları

| Hedef sitedeki bölüm | Klondaki rota |
| --- | --- |
| Ana sayfa | `/` |
| Kategori sayfaları (ör. Erkek > Futbol > Forma) | `/kategori/erkek/futbol/forma` |
| Ürün detay | `/urun/[slug]` |
| Arama | `/arama?q=` + anlık arama paneli |
| Kişiye özel ürünler | `/kisiye-ozel` |
| Kampanyalar | `/kampanyalar`, `/kampanyalar/[slug]` |
| Outlet | `/outlet` |
| Markalar | `/markalar`, `/marka/[slug]` |
| Mağazalar | `/magazalar` |
| Hediye kartı | `/hediye-karti` |
| Sepet / Ödeme | `/sepet`, `/odeme/adres` → `/odeme/kargo` → `/odeme/odeme-yontemi` |
| Üyelik | `/giris`, `/kayit`, `/sifremi-unuttum` + giriş penceresi |
| Hesabım | `/hesabim`, `/hesabim/siparislerim`, `/hesabim/adreslerim`, `/hesabim/favorilerim`, `/hesabim/yorumlarim` |
| Kurumsal / yardım sayfaları | `/hakkimizda`, `/sss`, `/iletisim`, `/gizlilik-politikasi`, `/iade-ve-degisim`, `/kullanim-kosullari`, `/bilgi/*` |
| Kargo takip | `/kargo-takip` |

## 4. Bilinçli farklılıklar

- **Marka:** gerçek kulüp adı, arma ve logo yerine kurgusal "Tribün Store" arması (kalkan + yıldız) çizildi.
- **Görseller:** ürün fotoğrafları yerine kod ile üretilmiş SVG çizimler (forma, eşofman, atkı, kupa...).
- **Metinler:** tüm metinler bu proje için yeniden yazıldı; footer'da eğitim amaçlı klon uyarısı var.
- **Erişilebilirlik:** hedef sitedeki açık gri metinler (`#9f9f9f`) WCAG AA için koyulaştırıldı.
- **Eklenenler:** karanlık tema, İngilizce arayüz, çerez bildirimi, kargo takip simülasyonu.
