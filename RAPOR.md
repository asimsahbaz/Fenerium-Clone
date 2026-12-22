# Proje Raporu — Fener Store (fenerium.com arayüz klonu)

> Bu rapor, projenin kendisi gibi yapay zeka (Claude) desteğiyle yazıldı; içeriği proje boyunca yaşadıklarıma dayanıyor.

**Öğrenci:** Mustafa Asım Şahbaz · **Ders:** Web Programlama · **Tarih:** Aralık 2026

## 1. Amaç ve kapsam

fenerium.com'un ön yüzü; Nuxt 3 (Composition API, TypeScript strict), Pinia, Express 5 ile yazılmış yerel bir katalog
API'si ve Firebase (Authentication + Firestore) kullanılarak yeniden oluşturuldu. Arayüz Atomic Design'a göre
19 atom, 38 molecule, 38 organism ve 5 şablondan oluşuyor; 24 sayfa türü ve 11 pencere var. Mağaza adı
"Fener Store"; resmî bir kulüp mağazası değildir. Arma, görseller ve metinler özgündür, hedef siteden içerik kopyalanmadı.

## 2. Karşılaşılan zorluklar ve çözümler

**Render modunu sayfa bazında seçmek.** Vitrin sayfaları (ana sayfa, kategori, ürün) SEO ve güncel fiyat için SSR;
bilgilendirme sayfaları nadiren değiştiği için SSG; sepet, ödeme ve hesap sayfaları kişisel veri içerdiği için CSR
yapıldı. Zorluk, SSG sayfalarının build sırasında API'ye ihtiyaç duymasıydı; bunu API'yi build süresince otomatik
başlatıp kapatan küçük bir betikle (`run-with-api.mjs`) çözüldü. Filtreleri URL'de tutmak, filtrelenmiş listenin de
sunucuda render edilmesini ve paylaşılabilmesini sağladı.

**Hidrasyon uyuşmazlıkları.** Sepet sayısı, tema ve dil gibi tarayıcıda saklanan bilgiler sunucuda bilinmiyor.
Bunlar `ClientOnly`, hidrasyon sonrası geri yükleme (`onNuxtReady`) ve `<head>`'de çalışan küçük bir tema betiğiyle
ayrıldı. Bir tanesi ancak ben siteyi gezerken ortaya çıktı: menüden hızlıca sayfa değiştirince konsolda uyuşmazlık
hatası çıkıyordu. Menü ve altbilgi artık sayfa değişmeden önce etkinleştiriliyor.

**Firebase olmadan da çalışabilmek.** Değerlendiren kişinin Firebase anahtarı olmayabilir. Aynı arayüzü uygulayan
iki servis var: Firebase servisi ve tarayıcıda çalışan yerel demo servisi. Anahtar varsa Firebase, yoksa demo
modu otomatik seçiliyor; böylece proje tek komutla çalışıyor. Güvenlik kurallarıyla her kullanıcının yalnızca kendi
verisine erişmesi ve siparişin istemciden değiştirilememesi sağlandı.

**Performans.** İlk Lighthouse mobil ölçümü 51'di. Ana nedenler: sıkıştırılmamış HTML, demo modunda bile önceden
indirilen 590 KB'lık Firebase SDK'sı, çok sayıda küçük CSS/JS dosyası ve ana sayfada LCP'nin hiç ölçülememesi.
Sonuncusunun nedeni ilginçti: kaydırmalı ürün listesi yüklenirken kendiliğinden hizalanıyor, tarayıcı bunu kullanıcı
kaydırması sayıp LCP ölçümünü durduruyordu. Sıkıştırma, gecikmeli hydration, pencerelerin ilk açılışta yüklenmesi ve
LCP görsellerinin önceden yüklenmesiyle masaüstünde 97–99, mobilde 67–88 aralığına çıkıldı.

**CSS'in sinsi hataları.** Scoped stilde `:global(html.dark) .x` yazımı Vue'da `.x` kısmını atıyor ve karanlık
temada tüm sayfayı gizliyordu. Ayrıca iki bileşenin aynı özgüllükteki kurallarından hangisinin kazanacağı CSS
dosyalarının yükleme sırasına bağlıydı. İkisi için de kalıcı kural (`AGENTS.md`) ve bir regresyon testi eklendi.

## 3. Yapay zekanın katkısı

- **Hız:** İskelet, tipler, örnek veri üreticisi, API, bileşenler ve testler kısa sürede, tutarlı bir yapıda yazıldı.
- **Kural takibi:** `AGENTS.md` sayesinde katman kuralları (molecule store kullanmaz, `any` yok vb.) korunabildi;
  kuralların uygulandığı betikle de denetlendi.
- **Hata ayıklama:** Lighthouse izinin (trace) analizi, karanlık tema hatasının kök nedeni ve facet sayılarındaki
  mantık hatası adım adım bulundu.
- **Doğrulama alışkanlığı:** Her aşamada tip denetimi, lint, test ve gerçek tarayıcıda ekran görüntüsü alındı.

## 4. Yapay zekanın eksik kaldığı noktalar

- Hataların bir kısmını **kendisi üretti** (karanlık tema, CSS sırası, boş commit, Vue Transition uyarısı) ve
  ancak test ve görsel kontrolle yakalandı. Yapay zekanın çıktısı doğrulanmadan kabul edilmemeli.
- **"Çalışıyor görünen" ama iş kuralı yanlış özellikler:** hediye kartı sayfası ödeme yapılmadan kod veriyordu;
  bunu yapay zeka değil ben fark ettim. Ardından yapılan taramada mükerrer sipariş, "ilk siparişe özel" kuponun
  herkese uygulanması ve açık yönlendirme gibi hatalar da çıktı. Ders: yapay zeka arayüzü hızlı kuruyor, ama
  iş kurallarını senaryo senaryo denemek geliştiricinin işi.
- Bir optimizasyon denemesi (`cssCodeSplit: false`) Nuxt ile uyumsuz çıktı ve geri alındı.
- Yapay zeka gerçek Firebase'e erişemedi. Projeyi ben oluşturdum, güvenlik kurallarını yayınladım, siteyi bağladım; giriş,
  sipariş ve hediye kartıyla ödemeyi kendim denedim.
- İngilizce seçeneği ilk hâlinde yalnızca arayüz yazılarını çeviriyor, ürün ve kategori adlarını Türkçe bırakıyordu.
  Bunu da ben fark ettim; sonrasında sitenin tamamı çevrildi.
- Lighthouse mobil puanı ölçümden ölçüme değişiyor; yapay zeka tek bir iyi sonucu raporlamak yerine aralık vermeli.

## 5. Sonuç ve öğrendiklerim

Bu projede Firebase'i ilk kez kullandım. Proje oluşturmayı, güvenlik kurallarını yayınlamayı ve anahtarları koda yazmadan
`.env` dosyasında tutmayı burada öğrendim. Siteyi kendi bilgisayarımda çalıştırırken de sorunlar yaşadım: arka planda açık
kalan eski sunucu yüzünden site 3002 portunda açıldı ve sayfalar 503 hatası verdi. Sebebi, API'nin yalnızca 3000 portundan
gelen isteklere izin vermesiydi (CORS). Port ve CORS'un ne işe yaradığını bu hatayla görmüş oldum.

Yapay zeka projeyi çok hızlandırdı, kodun büyük kısmını o yazdı. Ama "çalışıyor" dediği yerlerde bile hata çıkabiliyor:
hediye kartının ödeme yapmadan kod vermesini ve İngilizce çevirinin yarım kaldığını siteyi gerçek bir müşteri gibi gezerken
buldum. Bu yüzden her özelliği baştan sona denemek gerekiyor.

Ayrıntılı kayıt `AI-LOG.md`'de, kurulum ve gereksinim eşleştirmesi `README.md`'dedir.
