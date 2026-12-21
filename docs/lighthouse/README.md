# Lighthouse raporları

Üretim derlemesi (`npm run build && npm run start`, API ayrıca çalışırken) üzerinde Lighthouse 12 ile ölçüldü.
Raporları tarayıcıda açarak tüm denetimleri görebilirsiniz.

| Dosya | Cihaz | Performans | Erişilebilirlik | En iyi uygulamalar | SEO* |
| --- | --- | --- | --- | --- | --- |
| `anasayfa-mobil.html` | Mobil (yavaş 4G, 4x CPU) | 81 | 100 | 100 | 69 |
| `anasayfa-masaustu.html` | Masaüstü | 97 | 100 | 100 | 69 |

Diğer sayfaların ölçüm aralıkları ana `README.md` > Bonuslar bölümündedir. Mobil puan çalıştırmadan çalıştırmaya
±5 puan değişir. \*SEO puanı, klon site bilerek `noindex` + `robots.txt Disallow` kullandığı için düşüktür.

Kendiniz ölçmek için: Chrome > Geliştirici Araçları > Lighthouse > "Analyze page load"
(gizli pencerede, eklentiler kapalıyken).
