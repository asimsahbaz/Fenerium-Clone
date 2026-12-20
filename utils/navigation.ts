/**
 * Header mega menüsü ve mobil menü için statik navigasyon.
 * (Site iskeleti olduğu için API'ye bağlı değildir; böylece SSG sayfaları build sırasında API olmadan üretilebilir.)
 */
import type { NavItem, NavLink } from '~/types'

const k = (path: string) => `/kategori/${path}`

export const MAIN_NAV: NavItem[] = [
  {
    id: 'erkek',
    label: 'ERKEK',
    to: k('erkek'),
    image: '/images/categories/erkek.svg',
    groups: [
      {
        title: 'Öne Çıkanlar',
        to: k('erkek'),
        links: [
          { label: 'Yeni Sezon Ürünleri', to: `${k('erkek')}?tag=new` },
          { label: 'Çok Satanlar', to: `${k('erkek')}?sort=bestseller` },
          { label: 'İndirimli Ürünler', to: `${k('erkek')}?onSale=true` },
          { label: 'Retro', to: '/marka/sari-seri' },
        ],
      },
      { title: 'Futbol', to: k('erkek/futbol'), links: [{ label: 'Forma', to: k('erkek/futbol/forma') }, { label: 'Antrenman', to: k('erkek/futbol/antrenman') }] },
      { title: 'Basketbol', to: k('erkek/basketbol'), links: [{ label: 'Forma', to: k('erkek/basketbol/forma') }] },
      { title: 'Voleybol', to: k('erkek/voleybol'), links: [{ label: 'Forma', to: k('erkek/voleybol/forma') }] },
      { title: 'Giyim', to: k('erkek/giyim'), links: [{ label: 'Üst Giyim', to: k('erkek/giyim/ust-giyim') }, { label: 'Alt Giyim', to: k('erkek/giyim/alt-giyim') }, { label: 'Dış Giyim', to: k('erkek/giyim/dis-giyim') }] },
    ],
  },
  {
    id: 'kadin',
    label: 'KADIN',
    to: k('kadin'),
    image: '/images/categories/kadin.svg',
    groups: [
      { title: 'Öne Çıkanlar', to: k('kadin'), links: [{ label: 'Yeni Sezon Ürünleri', to: `${k('kadin')}?tag=new` }, { label: 'Çok Satanlar', to: `${k('kadin')}?sort=bestseller` }, { label: 'İndirimli Ürünler', to: `${k('kadin')}?onSale=true` }] },
      { title: 'Futbol', to: k('kadin/futbol'), links: [{ label: 'Forma', to: k('kadin/futbol/forma') }] },
      { title: 'Basketbol', to: k('kadin/basketbol'), links: [{ label: 'Forma', to: k('kadin/basketbol/forma') }] },
      { title: 'Voleybol', to: k('kadin/voleybol'), links: [{ label: 'Forma', to: k('kadin/voleybol/forma') }] },
      { title: 'Giyim', to: k('kadin/giyim'), links: [{ label: 'Üst Giyim', to: k('kadin/giyim/ust-giyim') }, { label: 'Alt Giyim', to: k('kadin/giyim/alt-giyim') }, { label: 'Dış Giyim', to: k('kadin/giyim/dis-giyim') }] },
    ],
  },
  {
    id: 'cocuk',
    label: 'ÇOCUK',
    to: k('cocuk'),
    image: '/images/categories/cocuk.svg',
    groups: [
      { title: 'Öne Çıkanlar', to: k('cocuk'), links: [{ label: 'Yeni Sezon Ürünleri', to: `${k('cocuk')}?tag=new` }, { label: 'Hediye Seçenekleri', to: `${k('cocuk')}?tag=gift` }] },
      { title: 'Futbol', to: k('cocuk/futbol'), links: [{ label: 'Forma', to: k('cocuk/futbol/forma') }, { label: 'Antrenman', to: k('cocuk/futbol/antrenman') }] },
      { title: 'Giyim', to: k('cocuk/giyim'), links: [{ label: 'Üst Giyim', to: k('cocuk/giyim/ust-giyim') }, { label: 'Alt Giyim', to: k('cocuk/giyim/alt-giyim') }, { label: 'Dış Giyim', to: k('cocuk/giyim/dis-giyim') }, { label: 'Bebek Giyim', to: k('cocuk/giyim/bebek') }] },
    ],
  },
  {
    id: 'ev-yasam',
    label: 'EV/YAŞAM',
    to: k('ev-yasam'),
    image: '/images/categories/ev-yasam.svg',
    groups: [
      { title: 'Öne Çıkanlar', to: k('ev-yasam'), links: [{ label: 'Hediye Seçenekleri', to: `${k('ev-yasam')}?tag=gift` }, { label: '3 Al 2 Öde', to: '/kampanyalar/hediyelik-3-al-2-ode' }] },
      { title: 'Ev & Yaşam', to: k('ev-yasam'), links: [{ label: 'Ev/Mutfak Gereçleri', to: k('ev-yasam/mutfak') }, { label: 'Ev Tekstili', to: k('ev-yasam/ev-tekstili') }, { label: 'Hobi & Eğlence', to: k('ev-yasam/hobi') }, { label: 'Kırtasiye', to: k('ev-yasam/kirtasiye') }, { label: 'Pet Ürünleri', to: k('ev-yasam/pet') }] },
    ],
  },
  {
    id: 'aksesuar',
    label: 'AKSESUAR',
    to: k('aksesuar'),
    image: '/images/categories/aksesuar.svg',
    groups: [
      { title: 'Öne Çıkanlar', to: k('aksesuar'), links: [{ label: 'Hediye Seçenekleri', to: `${k('aksesuar')}?tag=gift` }, { label: 'Online\'a Özel', to: `${k('aksesuar')}?tag=online-exclusive` }, { label: 'Sepette %40', to: '/kampanyalar/sepette-yuzde-40' }] },
      { title: 'Aksesuar', to: k('aksesuar'), links: [{ label: 'Atkı & Şal', to: k('aksesuar/atki-sal') }, { label: 'Bere & Şapka', to: k('aksesuar/bere-sapka') }, { label: 'Anahtarlık', to: k('aksesuar/anahtarlik') }, { label: 'Bileklik & Saat', to: k('aksesuar/bileklik-saat') }] },
      { title: 'Diğer', to: k('aksesuar'), links: [{ label: 'Bayrak & Rozet', to: k('aksesuar/bayrak') }, { label: 'Çanta & Cüzdan', to: k('aksesuar/canta') }, { label: 'Telefon Aksesuarı', to: k('aksesuar/telefon') }, { label: 'Ayakkabı & Terlik', to: k('aksesuar/ayakkabi-terlik') }] },
    ],
  },
  { id: 'outlet', label: 'OUTLET', to: '/outlet', highlight: true, groups: [] },
  { id: 'kampanyalar', label: 'KAMPANYALAR', to: '/kampanyalar', groups: [] },
  { id: 'hediye-karti', label: 'HEDİYE KARTI', to: '/hediye-karti', groups: [] },
]

/** Mobil menünün altındaki hızlı bağlantılar */
export const QUICK_LINKS: NavLink[] = [
  { label: 'Kargo Takibi', to: '/kargo-takip' },
  { label: 'Çok Satanlar', to: '/arama?q=forma&sort=bestseller' },
  { label: 'Yeni Ürünler', to: '/kategori/erkek?tag=new' },
  { label: 'Hediye Seçenekleri', to: '/kategori/ev-yasam?tag=gift' },
  { label: 'Mağazalarımız', to: '/magazalar' },
]

export interface FooterColumn {
  titleKey: 'footer.help' | 'footer.company' | 'footer.legal' | 'footer.popular'
  links: NavLink[]
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    titleKey: 'footer.help',
    links: [
      { label: 'Sıkça Sorulan Sorular', to: '/sss' },
      { label: 'İade ve Değişim', to: '/iade-ve-degisim' },
      { label: 'Kargo ve Teslimat', to: '/bilgi/kargo-ve-teslimat' },
      { label: 'Ödeme Seçenekleri', to: '/bilgi/odeme-secenekleri' },
      { label: 'Sipariş Koşulları', to: '/bilgi/siparis-kosullari' },
      { label: 'Kullanım Koşulları', to: '/kullanim-kosullari' },
      { label: 'Kargo Takip', to: '/kargo-takip' },
    ],
  },
  {
    titleKey: 'footer.company',
    links: [
      { label: 'Hakkımızda', to: '/hakkimizda' },
      { label: 'İletişim', to: '/iletisim' },
      { label: 'Mağazalarımız', to: '/magazalar' },
      { label: 'Markalar', to: '/markalar' },
      { label: 'Hediye Kartı', to: '/hediye-karti' },
    ],
  },
  {
    titleKey: 'footer.legal',
    links: [
      { label: 'Gizlilik ve Çerez Politikası', to: '/gizlilik-politikasi' },
      { label: 'Ön Bilgilendirme Formu', to: '/bilgi/on-bilgilendirme-formu' },
      { label: 'KVKK Aydınlatma Metni', to: '/bilgi/kvkk-aydinlatma-metni' },
      { label: 'Üyelik Sözleşmesi', to: '/bilgi/uyelik-sozlesmesi' },
    ],
  },
  {
    titleKey: 'footer.popular',
    links: [
      { label: 'Futbol Formaları', to: '/kategori/erkek/futbol/forma' },
      { label: 'Basketbol Formaları', to: '/kategori/erkek/basketbol/forma' },
      { label: 'Voleybol Formaları', to: '/kategori/kadin/voleybol/forma' },
      { label: 'Kişiye Özel Forma', to: '/kisiye-ozel' },
      { label: 'Retro Koleksiyon', to: '/marka/sari-seri' },
    ],
  },
]

/** Statik bilgilendirme sayfaları (sol menü — hedef sitedeki gibi) */
export const INFO_PAGES: NavLink[] = [
  { label: 'Hakkımızda', to: '/hakkimizda' },
  { label: 'İletişim', to: '/iletisim' },
  { label: 'Mağazalarımız', to: '/magazalar' },
  { label: 'Sıkça Sorulan Sorular', to: '/sss' },
  { label: 'Kullanım Koşulları', to: '/kullanim-kosullari' },
  { label: 'Gizlilik ve Çerez Politikası', to: '/gizlilik-politikasi' },
  { label: 'İade ve Değişim', to: '/iade-ve-degisim' },
  { label: 'Kargo ve Teslimat', to: '/bilgi/kargo-ve-teslimat' },
  { label: 'Ödeme Seçenekleri', to: '/bilgi/odeme-secenekleri' },
  { label: 'Sipariş Koşulları', to: '/bilgi/siparis-kosullari' },
  { label: 'Üyelik Sözleşmesi', to: '/bilgi/uyelik-sozlesmesi' },
  { label: 'KVKK Aydınlatma Metni', to: '/bilgi/kvkk-aydinlatma-metni' },
  { label: 'Ön Bilgilendirme Formu', to: '/bilgi/on-bilgilendirme-formu' },
]

export const ACCOUNT_LINKS = [
  { key: 'account.nav.profile', to: '/hesabim', icon: 'user' },
  { key: 'account.nav.orders', to: '/hesabim/siparislerim', icon: 'package' },
  { key: 'account.nav.addresses', to: '/hesabim/adreslerim', icon: 'pin' },
  { key: 'account.nav.favorites', to: '/hesabim/favorilerim', icon: 'heart' },
  { key: 'account.nav.reviews', to: '/hesabim/yorumlarim', icon: 'message' },
] as const
