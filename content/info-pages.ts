/**
 * Bilgilendirme sayfalarının içeriği (SSG — build sırasında HTML'e dönüştürülür).
 * Metinler bu eğitim projesi için ÖZGÜN olarak yazılmış örnek içeriklerdir; hukuki metin değildir.
 */
export interface InfoSection {
  heading: string
  paragraphs: string[]
  list?: string[]
}

export interface InfoPage {
  slug: string
  /** Başlığın kalın yazılan ilk kısmı (hedef sitedeki "**İade** ve Değişim" stili) */
  titleStrong: string
  titleRest: string
  description: string
  updatedAt: string
  sections: InfoSection[]
}

const DEMO_NOTE = 'Bu metin Web Programlama dersi kapsamında hazırlanmış örnek içeriktir; gerçek bir şirketi veya sözleşmeyi temsil etmez.'

export const INFO_PAGES_CONTENT: Record<string, InfoPage> = {
  'hakkimizda': {
    slug: 'hakkimizda',
    titleStrong: 'Hakkımızda',
    titleRest: '',
    description: 'Fener Store, taraftar kültürünü günlük hayata taşıyan kurgusal bir mağazadır; resmî bir kulüp mağazası değildir.',
    updatedAt: '2026-12-01',
    sections: [
      { heading: 'Biz Kimiz?', paragraphs: ['Fener Store; forma, antrenman ürünleri, aksesuar ve hediyelik eşyalarla taraftarları bir araya getiren kurgusal bir mağaza markasıdır. Bu site, fenerium.com ön yüzünün eğitim amaçlı bir arayüz klonu olarak geliştirilmiştir; herhangi bir kulüp veya şirketle bağlantısı yoktur, kulüp logosu ve ürün fotoğrafı kullanılmamıştır.', 'Mağazalarımızda ve online kanalımızda sunduğumuz tüm ürünler bu projede örnek veri olarak üretilmiştir.'] },
      { heading: 'Neler Sunuyoruz?', paragraphs: ['Sezonun maç formalarından günlük giyime, evinizi süsleyecek dekorasyon ürünlerinden patili dostlarınız için aksesuarlara kadar geniş bir ürün yelpazesi sunuyoruz.'], list: ['İsim ve numara baskılı kişiye özel formalar', 'Kampanyalı ve outlet ürünler', 'Mağazadan teslim alma seçeneği', 'Kolay iade ve değişim süreci'] },
      { heading: 'Proje Notu', paragraphs: [DEMO_NOTE] },
    ],
  },
  'iade-ve-degisim': {
    slug: 'iade-ve-degisim',
    titleStrong: 'İade',
    titleRest: 've Değişim',
    description: 'Ürün iade ve değişim koşulları, süreler ve adımlar.',
    updatedAt: '2026-11-20',
    sections: [
      { heading: 'Evden İade', paragraphs: ['Satın aldığınız ürünü, teslim tarihinden itibaren 14 gün içinde iade edebilirsiniz. İade talebinizi Hesabım > Siparişlerim sayfasından ilgili siparişi seçerek oluşturabilirsiniz.', 'Talebiniz onaylandığında size bir iade kodu verilir; ürünü orijinal ambalajı ve etiketiyle birlikte anlaşmalı kargo şubesine teslim etmeniz yeterlidir.'] },
      { heading: 'Mağazadan Değişim', paragraphs: ['Online satın aldığınız ürünleri fatura veya sipariş numarasıyla tüm Fener Store mağazalarında beden ya da renk değişimi için kullanabilirsiniz.'] },
      { heading: 'İade Edilemeyen Ürünler', paragraphs: ['Aşağıdaki ürünler hijyen ve kişiselleştirme nedeniyle iade ve değişim kapsamı dışındadır:'], list: ['İsim / numara baskısı yapılmış formalar', 'Ambalajı açılmış kişisel bakım ürünleri', 'Kullanılmış veya etiketi çıkarılmış ürünler'] },
      { heading: 'Ücret İadesi', paragraphs: ['İade edilen ürün depomuza ulaşıp kontrol edildikten sonra ücret iadesi, ödemede kullandığınız yönteme 3 iş günü içinde yapılır. Bankanıza bağlı olarak hesabınıza yansıması birkaç gün sürebilir.', DEMO_NOTE] },
    ],
  },
  'gizlilik-politikasi': {
    slug: 'gizlilik-politikasi',
    titleStrong: 'Gizlilik',
    titleRest: 've Çerez Politikası',
    description: 'Kişisel verilerin ve çerezlerin bu demo sitede nasıl kullanıldığı.',
    updatedAt: '2026-11-15',
    sections: [
      { heading: 'Hangi Verileri Topluyoruz?', paragraphs: ['Üye olduğunuzda ad, soyad, e-posta ve telefon bilgileriniz; sipariş verdiğinizde teslimat adresiniz kaydedilir. Bu demo projede veriler ya kendi Firebase projenize ya da yalnızca tarayıcınızın yerel depolamasına yazılır.'] },
      { heading: 'Ödeme Bilgileri', paragraphs: ['Kart numarası, son kullanma tarihi ve CVV bilgileri hiçbir koşulda saklanmaz veya bir sunucuya gönderilmez. Siparişe yalnızca kart markası ve taksit sayısı kaydedilir.'] },
      { heading: 'Çerezler ve Yerel Depolama', paragraphs: ['Sitede pazarlama veya takip çerezi kullanılmaz. Aşağıdaki tercihler tarayıcınızda saklanır:'], list: ['Sepet ve favori listesi (misafir kullanıcılar için)', 'Dil tercihi (çerez)', 'Açık / koyu tema tercihi', 'Çerez bildirimi tercihiniz'] },
      { heading: 'Haklarınız', paragraphs: ['Hesabım sayfasından bilgilerinizi güncelleyebilir, adreslerinizi ve değerlendirmelerinizi silebilirsiniz.', DEMO_NOTE] },
    ],
  },
  'kullanim-kosullari': {
    slug: 'kullanim-kosullari',
    titleStrong: 'Kullanım',
    titleRest: 'Koşulları',
    description: 'Site kullanımına ilişkin genel koşullar.',
    updatedAt: '2026-11-10',
    sections: [
      { heading: 'Genel', paragraphs: ['Bu siteyi kullanarak aşağıdaki koşulları kabul etmiş sayılırsınız. Site eğitim amaçlı bir demo olduğu için gerçek satış, ödeme veya kargo işlemi gerçekleşmez.'] },
      { heading: 'Fikri Mülkiyet', paragraphs: ['Sitedeki marka adları, logolar ve ürün görselleri bu proje için üretilmiş kurgusal içeriklerdir. Klonlanan sitenin logosu, fotoğrafları ve metinleri kullanılmamıştır.'] },
      { heading: 'Sorumluluk', paragraphs: ['Demo içerikte yer alan fiyat, stok ve kampanya bilgileri örnek veridir ve herhangi bir taahhüt içermez.', DEMO_NOTE] },
    ],
  },
  'kargo-ve-teslimat': {
    slug: 'kargo-ve-teslimat',
    titleStrong: 'Kargo',
    titleRest: 've Teslimat',
    description: 'Kargo ücretleri, teslimat süreleri ve mağazadan teslim seçeneği.',
    updatedAt: '2026-11-25',
    sections: [
      { heading: 'Teslimat Seçenekleri', paragraphs: ['Siparişinizi ödeme adımında seçtiğiniz yönteme göre teslim ediyoruz:'], list: ['Standart Teslimat: 2-4 iş günü, 3.500 TL ve üzeri siparişlerde ücretsiz (altında 79,90 TL)', 'Hızlı Teslimat: 1 iş günü, 149,90 TL', 'Mağazadan Teslim Al: 3-5 iş günü, ücretsiz'] },
      { heading: 'Kişiye Özel Ürünler', paragraphs: ['İsim ve numara baskılı ürünler üretim sonrası 3 iş günü içinde kargoya verilir.'] },
      { heading: 'Kargo Takibi', paragraphs: ['Siparişiniz kargoya verildiğinde takip numaranız sipariş detayında görünür. Kargo Takip sayfasından gönderinizin durumunu sorgulayabilirsiniz (simülasyon).', DEMO_NOTE] },
    ],
  },
  'odeme-secenekleri': {
    slug: 'odeme-secenekleri',
    titleStrong: 'Ödeme',
    titleRest: 'Seçenekleri',
    description: 'Kredi kartı, banka kartı ve havale seçenekleri; taksit bilgileri.',
    updatedAt: '2026-11-25',
    sections: [
      { heading: 'Kart ile Ödeme', paragraphs: ['Tüm kredi ve banka kartlarıyla ödeme yapabilirsiniz. 1.000 TL üzeri alışverişlerde 3, 5.000 TL üzeri alışverişlerde 6 taksit seçeneği sunulur.'] },
      { heading: 'Havale / EFT', paragraphs: ['Havale seçeneğinde siparişiniz, ödemeniz hesabımıza ulaştıktan sonra hazırlanmaya başlar.'] },
      { heading: 'Güvenlik', paragraphs: ['Bu demo sitede ödeme adımı tamamen simüle edilir; girilen kart bilgileri yalnızca tarayıcıda doğrulanır ve hiçbir yere kaydedilmez.', DEMO_NOTE] },
    ],
  },
  'siparis-kosullari': {
    slug: 'siparis-kosullari',
    titleStrong: 'Sipariş',
    titleRest: 'Koşulları',
    description: 'Sipariş onayı, iptal ve stok koşulları.',
    updatedAt: '2026-11-18',
    sections: [
      { heading: 'Sipariş Onayı', paragraphs: ['Siparişiniz ödeme adımı tamamlandığında oluşturulur ve sipariş numaranız ekranda gösterilir.'] },
      { heading: 'İptal', paragraphs: ['"Hazırlanıyor" durumuna geçmemiş siparişler için iptal talebi oluşturabilirsiniz.'] },
      { heading: 'Stok', paragraphs: ['Stok bilgileri anlık olarak güncellenir; nadiren yaşanabilecek stok uyuşmazlıklarında sizinle iletişime geçilir.', DEMO_NOTE] },
    ],
  },
  'uyelik-sozlesmesi': {
    slug: 'uyelik-sozlesmesi',
    titleStrong: 'Üyelik',
    titleRest: 'Sözleşmesi',
    description: 'Üyelik koşulları ve tarafların hak ve yükümlülükleri (örnek metin).',
    updatedAt: '2026-11-01',
    sections: [
      { heading: 'Taraflar', paragraphs: ['Bu sözleşme, Fener Store (kurgusal) ile siteye üye olan kullanıcı arasında, üyeliğin kurulmasıyla yürürlüğe girer.'] },
      { heading: 'Üyenin Yükümlülükleri', paragraphs: ['Üye, kayıt sırasında doğru bilgi vermeyi ve şifresini üçüncü kişilerle paylaşmamayı kabul eder.'] },
      { heading: 'Sona Erme', paragraphs: ['Üye dilediği zaman üyeliğini sonlandırabilir.', DEMO_NOTE] },
    ],
  },
  'kvkk-aydinlatma-metni': {
    slug: 'kvkk-aydinlatma-metni',
    titleStrong: 'KVKK',
    titleRest: 'Aydınlatma Metni',
    description: 'Kişisel verilerin işlenmesine ilişkin aydınlatma (örnek metin).',
    updatedAt: '2026-11-01',
    sections: [
      { heading: 'Veri Sorumlusu', paragraphs: ['Bu demo projede veri sorumlusu, projeyi çalıştıran kişi veya kurumdur. Veriler, yapılandırılan Firebase projesinde veya tarayıcınızda tutulur.'] },
      { heading: 'İşleme Amaçları', paragraphs: ['Kişisel veriler; üyelik oluşturma, sipariş teslimatı ve müşteri hizmetleri amaçlarıyla işlenir.'] },
      { heading: 'Haklarınız', paragraphs: ['Verilerinize erişme, düzeltilmesini veya silinmesini talep etme hakkına sahipsiniz.', DEMO_NOTE] },
    ],
  },
  'on-bilgilendirme-formu': {
    slug: 'on-bilgilendirme-formu',
    titleStrong: 'Ön',
    titleRest: 'Bilgilendirme Formu',
    description: 'Mesafeli satış öncesi bilgilendirme (örnek metin).',
    updatedAt: '2026-11-01',
    sections: [
      { heading: 'Satıcı Bilgileri', paragraphs: ['Unvan: Fener Store (kurgusal) — Adres: Örnek Cad. No: 12, İstanbul — Telefon: 0850 000 00 00'] },
      { heading: 'Ürün ve Ödeme', paragraphs: ['Sipariş edilen ürünlerin temel nitelikleri, vergiler dahil toplam fiyatı ve ödeme şekli ödeme adımındaki sipariş özetinde gösterilir.'] },
      { heading: 'Cayma Hakkı', paragraphs: ['Teslimattan itibaren 14 gün içinde cayma hakkınızı kullanabilirsiniz; kişiselleştirilmiş ürünler bu hakkın kapsamı dışındadır.', DEMO_NOTE] },
    ],
  },
}

export function getInfoPage(slug: string): InfoPage | undefined {
  return INFO_PAGES_CONTENT[slug]
}
