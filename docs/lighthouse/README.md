# Lighthouse raporları

Üretim derlemesi (`npm run build && npm run start`, API ayrıca çalışırken) üzerinde Lighthouse 12 ile ölçüldü.
Raporları tarayıcıda açarak tüm denetimleri görebilirsiniz.

| Dosya | Cihaz | Performans | Erişilebilirlik | En iyi uygulamalar | SEO* |
| --- | --- | --- | --- | --- | --- |
| `anasayfa-mobil.html` | Mobil (yavaş 4G, 4x CPU) | 68 (ardışık ölçümlerde 68–80) | 100 | 100 | 69 |
| `anasayfa-masaustu.html` | Masaüstü | 98 | 100 | 100 | 69 |

Diğer sayfaların ölçüm aralıkları ana `README.md` > Bonuslar bölümündedir. Mobil puan, ölçümün yapıldığı makinenin yüküne göre
çalıştırmadan çalıştırmaya ±6 puan değişir (21 Aralık 2026 ölçümleri; aynı ortamda önceki sürüm 74–82 ölçüldü). \*SEO puanı, klon site bilerek `noindex` + `robots.txt Disallow` kullandığı için düşüktür.

Kendiniz ölçmek için: Chrome > Geliştirici Araçları > Lighthouse > "Analyze page load"
(gizli pencerede, eklentiler kapalıyken).
