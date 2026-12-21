/**
 * Statik katalog tanımları. Tüm marka, mağaza ve kampanya adları KURGUSALDIR;
 * metinler bu proje için özgün olarak yazılmıştır.
 */
import type {
  Banner,
  Brand,
  Campaign,
  Category,
  Collection,
  ColorOption,
  Coupon,
  FaqItem,
  Player,
  ShippingOption,
  StoreLocation,
} from '../../types'
import { projectTR } from '../../utils/geo'

export const COLORS: Record<string, ColorOption> = {
  cubuklu: { code: 'cubuklu', name: 'Sarı-Lacivert Çubuklu', hex: '#FFED00' },
  lacivert: { code: 'lacivert', name: 'Lacivert', hex: '#1D3075' },
  sari: { code: 'sari', name: 'Sarı', hex: '#FFED00' },
  beyaz: { code: 'beyaz', name: 'Beyaz', hex: '#FFFFFF' },
  siyah: { code: 'siyah', name: 'Siyah', hex: '#202128' },
  gri: { code: 'gri', name: 'Gri', hex: '#A4AAB7' },
  ekru: { code: 'ekru', name: 'Ekru', hex: '#EFE6D2' },
}

export const BRANDS: Brand[] = [
  { slug: 'arena-pro', name: 'Arena Pro', logoText: 'ARENA PRO', color: '#1D3075', founded: 1998, tagline: 'Sahada ve tribünde teknik performans', description: 'Maç ve antrenman formalarının kurgusal teknik sponsoru. Nefes alan kumaşlar ve hafif kesimlerle sezonun tüm formaları bu markada.' },
  { slug: 'tribun-originals', name: 'Tribün Originals', logoText: 'TRİBÜN', color: '#24326D', founded: 2010, tagline: 'Tribünden sokağa günlük stil', description: 'Taraftar kültüründen ilham alan günlük giyim serisi: sweatshirt, kapüşonlu ve tişörtler.' },
  { slug: 'lacivert-line', name: 'Lacivert Line', logoText: 'LACİVERT LINE', color: '#1A2552', founded: 2004, tagline: 'Zamansız lacivert koleksiyonlar', description: 'Daha şık kesimler ve premium kumaşlar arayanlar için ceket, mont ve polo seçenekleri.' },
  { slug: 'sari-seri', name: 'Sarı Seri', logoText: 'SARI SERİ', color: '#B8A800', founded: 2015, tagline: 'Retro ruh, modern dokunuş', description: 'Eski sezonların tasarımlarından ilham alan retro forma ve aksesuar serisi.' },
  { slug: 'derbi-wear', name: 'Derbi Wear', logoText: 'DERBİ', color: '#366CE0', founded: 2012, tagline: 'Maç günü aksesuarları', description: 'Atkı, bere, bayrak ve şapka gibi maç günü vazgeçilmezleri.' },
  { slug: 'minik-taraftar', name: 'Minik Taraftar', logoText: 'MİNİK', color: '#E0A800', founded: 2016, tagline: 'Küçük taraftarlar için büyük sevgi', description: 'Bebek ve çocuklar için rahat, dayanıklı ve renkli ürünler.' },
  { slug: 'kupa-home', name: 'Kupa Home', logoText: 'KUPA HOME', color: '#4B5B8F', founded: 2018, tagline: 'Evin her köşesinde renkler', description: 'Kupa, kırlent, havlu ve dekorasyon ürünleriyle evinize taraftar dokunuşu.' },
  { slug: 'stadyum-gear', name: 'Stadyum Gear', logoText: 'STADYUM', color: '#2B2E3A', founded: 2014, tagline: 'Her gün yanında', description: 'Çanta, telefon kılıfı, saat ve günlük aksesuarlar.' },
  { slug: 'patifan', name: 'PatiFan', logoText: 'PATİFAN', color: '#C4843E', founded: 2020, tagline: 'Patili dostlar da taraftar', description: 'Kedi ve köpekler için bandana, tasma ve oyuncaklar.' },
]

/** Kategori ağacı. path, /kategori/{path} URL'sini oluşturur. */
const CATEGORY_TREE: Array<[slug: string, name: string, parent: string | null, description: string]> = [
  ['erkek', 'Erkek', null, 'Erkek forma, antrenman ve günlük giyim ürünleri.'],
  ['erkek-futbol', 'Futbol', 'erkek', 'Erkek futbol ürünleri.'],
  ['erkek-futbol-forma', 'Forma', 'erkek-futbol', 'İç saha, deplasman, üçüncü ve kaleci formaları.'],
  ['erkek-futbol-antrenman', 'Antrenman', 'erkek-futbol', 'Antrenman tişörtü, eşofman ve sweatshirtler.'],
  ['erkek-basketbol', 'Basketbol', 'erkek', 'Erkek basketbol ürünleri.'],
  ['erkek-basketbol-forma', 'Forma', 'erkek-basketbol', 'Basketbol maç formaları.'],
  ['erkek-voleybol', 'Voleybol', 'erkek', 'Erkek voleybol ürünleri.'],
  ['erkek-voleybol-forma', 'Forma', 'erkek-voleybol', 'Voleybol maç formaları.'],
  ['erkek-giyim', 'Giyim', 'erkek', 'Erkek günlük giyim.'],
  ['erkek-giyim-ust-giyim', 'Üst Giyim', 'erkek-giyim', 'Tişört, polo, sweatshirt ve kapüşonlular.'],
  ['erkek-giyim-alt-giyim', 'Alt Giyim', 'erkek-giyim', 'Eşofman altı ve şortlar.'],
  ['erkek-giyim-dis-giyim', 'Dış Giyim', 'erkek-giyim', 'Mont, ceket ve yelekler.'],
  ['kadin', 'Kadın', null, 'Kadın forma ve günlük giyim ürünleri.'],
  ['kadin-futbol', 'Futbol', 'kadin', 'Kadın futbol ürünleri.'],
  ['kadin-futbol-forma', 'Forma', 'kadin-futbol', 'Kadın kesim futbol formaları.'],
  ['kadin-basketbol', 'Basketbol', 'kadin', 'Kadın basketbol ürünleri.'],
  ['kadin-basketbol-forma', 'Forma', 'kadin-basketbol', 'Kadın basketbol formaları.'],
  ['kadin-voleybol', 'Voleybol', 'kadin', 'Kadın voleybol ürünleri.'],
  ['kadin-voleybol-forma', 'Forma', 'kadin-voleybol', 'Kadın voleybol maç formaları.'],
  ['kadin-giyim', 'Giyim', 'kadin', 'Kadın günlük giyim.'],
  ['kadin-giyim-ust-giyim', 'Üst Giyim', 'kadin-giyim', 'Tişört, sweatshirt ve kapüşonlular.'],
  ['kadin-giyim-alt-giyim', 'Alt Giyim', 'kadin-giyim', 'Tayt ve eşofman altları.'],
  ['kadin-giyim-dis-giyim', 'Dış Giyim', 'kadin-giyim', 'Ceket ve yelekler.'],
  ['cocuk', 'Çocuk', null, 'Çocuk ve bebek ürünleri.'],
  ['cocuk-futbol', 'Futbol', 'cocuk', 'Çocuk futbol ürünleri.'],
  ['cocuk-futbol-forma', 'Forma', 'cocuk-futbol', 'Çocuk formaları.'],
  ['cocuk-futbol-antrenman', 'Antrenman', 'cocuk-futbol', 'Çocuk antrenman ürünleri.'],
  ['cocuk-giyim', 'Giyim', 'cocuk', 'Çocuk günlük giyim.'],
  ['cocuk-giyim-ust-giyim', 'Üst Giyim', 'cocuk-giyim', 'Çocuk tişört ve sweatshirtleri.'],
  ['cocuk-giyim-alt-giyim', 'Alt Giyim', 'cocuk-giyim', 'Çocuk eşofman altları.'],
  ['cocuk-giyim-dis-giyim', 'Dış Giyim', 'cocuk-giyim', 'Çocuk montları.'],
  ['cocuk-giyim-bebek', 'Bebek Giyim', 'cocuk-giyim', 'Bebek zıbın ve setleri.'],
  ['ev-yasam', 'Ev/Yaşam', null, 'Ev, mutfak, hobi ve evcil hayvan ürünleri.'],
  ['ev-yasam-mutfak', 'Ev/Mutfak Gereçleri', 'ev-yasam', 'Kupa ve termoslar.'],
  ['ev-yasam-ev-tekstili', 'Ev Tekstili', 'ev-yasam', 'Kırlent ve havlular.'],
  ['ev-yasam-hobi', 'Hobi & Eğlence', 'ev-yasam', 'Top ve peluş oyuncaklar.'],
  ['ev-yasam-kirtasiye', 'Kırtasiye', 'ev-yasam', 'Defter ve kırtasiye ürünleri.'],
  ['ev-yasam-pet', 'Pet Ürünleri', 'ev-yasam', 'Patili dostlar için ürünler.'],
  ['aksesuar', 'Aksesuar', null, 'Atkı, bere, şapka, çanta ve daha fazlası.'],
  ['aksesuar-atki-sal', 'Atkı & Şal', 'aksesuar', 'Dokuma ve örme atkılar.'],
  ['aksesuar-bere-sapka', 'Bere & Şapka', 'aksesuar', 'Bere ve şapkalar.'],
  ['aksesuar-anahtarlik', 'Anahtarlık', 'aksesuar', 'Metal ve figürlü anahtarlıklar.'],
  ['aksesuar-bileklik-saat', 'Bileklik & Saat', 'aksesuar', 'Bileklik ve kol saatleri.'],
  ['aksesuar-bayrak', 'Bayrak & Rozet', 'aksesuar', 'Taraftar bayrakları.'],
  ['aksesuar-canta', 'Çanta & Cüzdan', 'aksesuar', 'Sırt çantaları.'],
  ['aksesuar-telefon', 'Telefon Aksesuarı', 'aksesuar', 'Telefon kılıfları.'],
  ['aksesuar-ayakkabi-terlik', 'Ayakkabı & Terlik', 'aksesuar', 'Terlikler.'],
]

export function buildCategories(): Category[] {
  const bySlug = new Map<string, Category>()
  CATEGORY_TREE.forEach(([slug, name, parent, description], index) => {
    const parentCat = parent ? bySlug.get(parent) : undefined
    if (parent && !parentCat) throw new Error(`Üst kategori bulunamadı: ${parent}`)
    const lastSegment = parentCat ? slug.slice(parentCat.slug.length + 1) : slug
    const category: Category = {
      slug,
      name,
      path: parentCat ? `${parentCat.path}/${lastSegment}` : slug,
      parentSlug: parent,
      level: parentCat ? parentCat.level + 1 : 0,
      description,
      image: parentCat ? null : `/images/categories/${slug}.svg`,
      order: index,
    }
    bySlug.set(slug, category)
  })
  return [...bySlug.values()]
}

const NOW = new Date('2026-12-01T09:00:00+03:00')
const iso = (offsetDays: number) => new Date(NOW.getTime() + offsetDays * 86400000).toISOString()

export const CAMPAIGNS: Campaign[] = [
  {
    slug: 'forma-festivali',
    title: 'Forma Festivali',
    subtitle: 'Yeni sezon formalarında sepette %20 indirim',
    description: 'Yeni sezonun iç saha, deplasman ve üçüncü formalarında indirim sepette otomatik olarak uygulanır. Kişiselleştirme ücreti indirime dahil değildir.',
    type: 'cart-discount',
    rate: 0.2,
    buyX: null,
    payY: null,
    startsAt: iso(-20),
    endsAt: iso(200),
    theme: 'royal',
    poster: '/images/campaigns/forma-festivali.svg',
    terms: ['İndirim sepette uygulanır.', 'Kişiselleştirme (isim/numara) ücreti indirime dahil değildir.', 'Diğer kupon kodlarıyla birlikte kullanılabilir.'],
  },
  {
    slug: 'sezon-indirimi',
    title: 'Sonbahar-Kış Sezonu',
    subtitle: 'Seçili tekstil ürünlerinde net %40 indirim',
    description: 'Seçili sweatshirt, kapüşonlu, mont ve eşofmanlarda etiket fiyatına net %40 indirim uygulanmıştır.',
    type: 'listing-discount',
    rate: 0.4,
    buyX: null,
    payY: null,
    startsAt: iso(-10),
    endsAt: iso(190),
    theme: 'navy',
    poster: '/images/campaigns/sezon-indirimi.svg',
    terms: ['İndirimli fiyatlar ürün sayfasında gösterilir.', 'Stoklarla sınırlıdır.'],
  },
  {
    slug: 'sepette-yuzde-40',
    title: 'Sepette %40',
    subtitle: 'Seçili atkı, bere ve sweatshirtlerde sepette %40',
    description: 'Ürün kartında "Sepette %40 İndirim" etiketi bulunan ürünlerde indirim sepete eklendiğinde uygulanır.',
    type: 'cart-discount',
    rate: 0.4,
    buyX: null,
    payY: null,
    startsAt: iso(-5),
    endsAt: iso(180),
    theme: 'stripes',
    poster: '/images/campaigns/sepette-yuzde-40.svg',
    terms: ['Etiketli ürünlerde geçerlidir.', 'İndirim sepet özetinde ayrıca gösterilir.'],
  },
  {
    slug: 'hediyelik-3-al-2-ode',
    title: 'Hediyelikte 3 Al 2 Öde',
    subtitle: 'Kupa, anahtarlık ve kırtasiyede en ucuzu bizden',
    description: 'Kampanyalı hediyelik ürünlerden 3 adet aldığınızda en düşük fiyatlı ürün ücretsizdir.',
    type: 'buy-x-pay-y',
    rate: 0,
    buyX: 3,
    payY: 2,
    startsAt: iso(-15),
    endsAt: iso(210),
    theme: 'yellow',
    poster: '/images/campaigns/hediyelik-3-al-2-ode.svg',
    terms: ['Her 3 üründe en düşük fiyatlı 1 ürün ücretsizdir.', 'Farklı ürünler karıştırılabilir.'],
  },
  {
    slug: 'outlet',
    title: 'Outlet',
    subtitle: 'Geçen sezon ürünlerinde %60\'a varan indirim',
    description: 'Geçmiş sezonların forma ve tekstil ürünleri outlet fiyatlarıyla.',
    type: 'outlet',
    rate: 0.6,
    buyX: null,
    payY: null,
    startsAt: iso(-60),
    endsAt: iso(240),
    theme: 'dark',
    poster: '/images/campaigns/outlet.svg',
    terms: ['Outlet ürünlerinde değişim yapılabilir, iade süresi 14 gündür.'],
  },
]

export const BANNERS: Banner[] = [
  {
    id: 'hero-forma',
    placement: 'home-hero',
    eyebrow: '26/27 SEZONU',
    title: 'ÇUBUKLU FORMA VE GRUPLARINDA',
    highlight: 'SEPETTE %20!',
    subtitle: '*Kampanya detaylarına kampanyalar sayfasından ulaşabilirsiniz.',
    ctaLabel: 'ALIŞVERİŞE BAŞLA',
    ctaLink: '/kampanyalar/forma-festivali',
    theme: 'royal',
    image: '/images/hero/forma-cubuklu.svg',
    prices: [
      { label: 'ÇUBUKLU', sublabel: 'YETİŞKİN FORMA', price: 3999 },
      { label: 'ÇUBUKLU', sublabel: 'ÇOCUK FORMA', price: 2999 },
      { label: 'ÇUBUKLU', sublabel: 'MİNİ SET', price: 2499 },
    ],
    order: 1,
  },
  {
    id: 'hero-sezon',
    placement: 'home-hero',
    eyebrow: 'SONBAHAR-KIŞ SEZONU',
    title: 'TÜM TEKSTİLDE',
    highlight: 'NET %40 İNDİRİM',
    subtitle: 'Sweatshirt, kapüşonlu ve montlarda sezonun en iyi fiyatları.',
    ctaLabel: 'KOLEKSİYONU KEŞFET',
    ctaLink: '/kampanyalar/sezon-indirimi',
    theme: 'navy',
    image: '/images/hero/hoodie-lacivert.svg',
    prices: [],
    order: 2,
  },
  {
    id: 'hero-kisiye-ozel',
    placement: 'home-hero',
    eyebrow: 'KİŞİYE ÖZEL',
    title: 'FORMANI',
    highlight: 'SEN TASARLA',
    subtitle: 'İsmini ve numaranı ekle, baskılı formanı 3 iş gününde kargoya verelim.',
    ctaLabel: 'HEMEN TASARLA',
    ctaLink: '/kisiye-ozel',
    theme: 'stripes',
    image: '/images/hero/forma-sirt.svg',
    prices: [],
    order: 3,
  },
  {
    id: 'hero-outlet',
    placement: 'home-hero',
    eyebrow: 'OUTLET',
    title: '%60\'A VARAN',
    highlight: 'İNDİRİM',
    subtitle: 'Geçen sezonun favorileri outlet fiyatlarıyla.',
    ctaLabel: 'KEŞFET',
    ctaLink: '/outlet',
    theme: 'yellow',
    image: '/images/hero/atki.svg',
    prices: [],
    order: 4,
  },
  {
    id: 'mid-outlet',
    placement: 'home-mid',
    eyebrow: '',
    title: 'OUTLET',
    highlight: 'İNDİRİM',
    subtitle: '',
    ctaLabel: 'KEŞFET',
    ctaLink: '/outlet',
    theme: 'navy',
    image: null,
    prices: [],
    order: 1,
  },
]

export const COLLECTIONS: Collection[] = [
  { slug: 'yildonumu', title: 'Yıldönümü Koleksiyonu', to: '/kategori/erkek/giyim/ust-giyim', image: '/images/collections/yildonumu.svg' },
  { slug: 'antrenman', title: 'Antrenman Ürünleri', to: '/kategori/erkek/futbol/antrenman', image: '/images/collections/antrenman.svg' },
  { slug: 'tribun', title: 'Tribün Ürünleri', to: '/marka/tribun-originals', image: '/images/collections/tribun.svg' },
  { slug: 'retro', title: 'Retro Koleksiyon', to: '/marka/sari-seri', image: '/images/collections/retro.svg' },
  { slug: 'basketbol', title: 'Basketbol', to: '/kategori/erkek/basketbol', image: '/images/collections/basketbol.svg' },
  { slug: 'kis', title: 'Kış Aksesuarları', to: '/kategori/aksesuar/bere-sapka', image: '/images/collections/kis.svg' },
]

export const PLAYERS: Player[] = [
  { id: 'p1', name: 'Kaan Demirtaş', number: 1, position: 'Kaleci', branch: 'futbol', image: '/images/players/1.svg' },
  { id: 'p4', name: 'Efe Aksoy', number: 4, position: 'Defans', branch: 'futbol', image: '/images/players/4.svg' },
  { id: 'p8', name: 'Deniz Arslan', number: 8, position: 'Orta Saha', branch: 'futbol', image: '/images/players/8.svg' },
  { id: 'p10', name: 'Burak Yıldırım', number: 10, position: 'Orta Saha', branch: 'futbol', image: '/images/players/10.svg' },
  { id: 'p11', name: 'Onur Şahin', number: 11, position: 'Kanat', branch: 'futbol', image: '/images/players/11.svg' },
  { id: 'p9', name: 'Mert Kılıç', number: 9, position: 'Forvet', branch: 'futbol', image: '/images/players/9.svg' },
  { id: 'p23', name: 'Arda Tekin', number: 23, position: 'Guard', branch: 'basketbol', image: '/images/players/23.svg' },
  { id: 'p7', name: 'Selin Ateş', number: 7, position: 'Pasör', branch: 'voleybol', image: '/images/players/7.svg' },
]

/** Mağaza konumları gerçek il koordinatlarından şematik haritaya izdüşürülür (utils/geo.ts) */
const map = (lon: number, lat: number) => {
  const p = projectTR(lon, lat)
  return { mapX: p.x, mapY: p.y }
}

export const STORES: StoreLocation[] = [
  { id: 's1', name: 'Tribün Store Kadıköy', city: 'İstanbul', district: 'Kadıköy', address: 'Örnek Cad. No: 12', phone: '0850 000 00 01', hours: '10:00 - 22:00', type: 'magaza', ...map(29.03, 40.99) },
  { id: 's2', name: 'Tribün Store Stadyum', city: 'İstanbul', district: 'Kadıköy', address: 'Stadyum Sok. No: 1 (Kapı 3)', phone: '0850 000 00 02', hours: 'Maç günleri 09:00 - 23:00', type: 'stadyum', ...map(29.05, 40.98) },
  { id: 's3', name: 'Tribün Store Ataşehir AVM', city: 'İstanbul', district: 'Ataşehir', address: 'Deneme AVM, Kat 2', phone: '0850 000 00 03', hours: '10:00 - 22:00', type: 'avm', ...map(29.12, 40.99) },
  { id: 's4', name: 'Tribün Store Ankara', city: 'Ankara', district: 'Çankaya', address: 'Temsili Bulvarı No: 45', phone: '0850 000 00 04', hours: '10:00 - 21:00', type: 'magaza', ...map(32.86, 39.93) },
  { id: 's5', name: 'Tribün Store İzmir', city: 'İzmir', district: 'Konak', address: 'Kordon Örnek Sok. No: 8', phone: '0850 000 00 05', hours: '10:00 - 21:00', type: 'magaza', ...map(27.14, 38.42) },
  { id: 's6', name: 'Tribün Store Bursa AVM', city: 'Bursa', district: 'Nilüfer', address: 'Örnek AVM, Kat 1', phone: '0850 000 00 06', hours: '10:00 - 22:00', type: 'avm', ...map(28.95, 40.21) },
  { id: 's7', name: 'Tribün Store Antalya', city: 'Antalya', district: 'Muratpaşa', address: 'Sahil Örnek Cad. No: 21', phone: '0850 000 00 07', hours: '10:00 - 22:00', type: 'magaza', ...map(30.71, 36.89) },
  { id: 's8', name: 'Tribün Store Trabzon', city: 'Trabzon', district: 'Ortahisar', address: 'Meydan Örnek Sok. No: 3', phone: '0850 000 00 08', hours: '10:00 - 21:00', type: 'magaza', ...map(39.72, 41.0) },
  { id: 's9', name: 'Tribün Store Eskişehir AVM', city: 'Eskişehir', district: 'Tepebaşı', address: 'Deneme AVM, Kat 0', phone: '0850 000 00 09', hours: '10:00 - 22:00', type: 'avm', ...map(30.52, 39.78) },
  { id: 's10', name: 'Tribün Store Adana', city: 'Adana', district: 'Seyhan', address: 'Örnek Bulvarı No: 77', phone: '0850 000 00 10', hours: '10:00 - 21:00', type: 'magaza', ...map(35.32, 37.0) },
]

export const FAQ: FaqItem[] = [
  { id: 'f1', category: 'Sipariş', question: 'Siparişimi nasıl takip edebilirim?', answer: 'Hesabım > Siparişlerim sayfasından siparişinizin durumunu görebilir, kargoya verilen siparişler için Kargo Takip sayfasına takip numaranızı girebilirsiniz.' },
  { id: 'f2', category: 'Sipariş', question: 'Siparişimi iptal edebilir miyim?', answer: 'Siparişiniz "Hazırlanıyor" durumuna geçmeden önce Hesabım > Siparişlerim sayfasından iptal talebi oluşturabilirsiniz. (Bu projede iptal işlemi simüle edilir.)' },
  { id: 'f3', category: 'Kargo', question: 'Kargo ücreti ne kadar?', answer: '3.500 TL ve üzeri siparişlerde standart kargo ücretsizdir. Altındaki siparişlerde standart kargo 79,90 TL, hızlı teslimat 149,90 TL\'dir.' },
  { id: 'f4', category: 'Kargo', question: 'Siparişim kaç günde elime ulaşır?', answer: 'Standart teslimat 2-4 iş günü, hızlı teslimat 1 iş günü sürer. Kişiye özel baskılı ürünler 3 iş günü içinde kargoya verilir.' },
  { id: 'f5', category: 'İade ve Değişim', question: 'İade süresi kaç gündür?', answer: 'Teslim tarihinden itibaren 14 gün içinde, etiketi sökülmemiş ve kullanılmamış ürünler için iade talebi oluşturabilirsiniz.' },
  { id: 'f6', category: 'İade ve Değişim', question: 'Kişiselleştirilmiş ürünleri iade edebilir miyim?', answer: 'İsim veya numara baskısı yapılmış ürünler size özel üretildiği için iade ve değişim kapsamı dışındadır.' },
  { id: 'f7', category: 'Ödeme', question: 'Hangi ödeme yöntemlerini kullanabilirim?', answer: 'Kredi kartı, banka kartı ve havale/EFT seçenekleri sunulmaktadır. Bu proje bir demodur; gerçek ödeme alınmaz.' },
  { id: 'f8', category: 'Ödeme', question: 'Taksit seçenekleri var mı?', answer: 'Kredi kartlarına 1, 2, 3 ve 6 taksit seçenekleri sunulur. 5.000 TL üzeri alışverişlerde 6 taksit seçeneği aktif olur.' },
  { id: 'f9', category: 'Üyelik', question: 'Şifremi unuttum, ne yapmalıyım?', answer: 'Giriş sayfasındaki "Şifreni mi unuttun?" bağlantısından e-posta adresinizi girerek şifre sıfırlama bağlantısı alabilirsiniz.' },
  { id: 'f10', category: 'Üyelik', question: 'Üyelik bilgilerimi nasıl güncellerim?', answer: 'Hesabım > Profilim sayfasından ad, soyad, telefon ve bülten tercihlerinizi güncelleyebilirsiniz.' },
  { id: 'f11', category: 'Kişiselleştirme', question: 'Formaya hangi isim ve numaraları yazdırabilirim?', answer: 'İsim alanına en fazla 12 harf, numara alanına 1 ile 99 arasında bir sayı yazabilirsiniz. Uygunsuz ifadeler içeren baskı talepleri iptal edilir.' },
  { id: 'f12', category: 'Kişiselleştirme', question: 'Baskı ücreti ne kadar?', answer: 'İsim ve numara baskısı ürün başına 250 TL\'dir. Ücret sepet özetinde ayrıca gösterilir.' },
]

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'standard', title: 'Standart Teslimat', description: '3.500 TL ve üzeri siparişlerde ücretsiz', price: 79.9, freeThreshold: 3500, estimatedDays: '2-4 iş günü' },
  { id: 'express', title: 'Hızlı Teslimat', description: 'Ertesi iş günü kapınızda', price: 149.9, freeThreshold: null, estimatedDays: '1 iş günü' },
  { id: 'store-pickup', title: 'Mağazadan Teslim Al', description: 'Seçtiğiniz mağazadan ücretsiz teslim alın', price: 0, freeThreshold: null, estimatedDays: '3-5 iş günü' },
]

export const COUPONS: Coupon[] = [
  { code: 'TRIBUN10', type: 'percent', value: 10, minTotal: 500, description: '500 TL ve üzeri sepette %10 indirim' },
  { code: 'HOSGELDIN150', type: 'fixed', value: 150, minTotal: 1000, firstOrderOnly: true, description: '1.000 TL ve üzeri ilk siparişe 150 TL indirim' },
]

export const POPULAR_TERMS = ['forma', 'çubuklu', 'atkı', 'sweatshirt', 'bere', 'kupa', 'çocuk forma', 'retro']
