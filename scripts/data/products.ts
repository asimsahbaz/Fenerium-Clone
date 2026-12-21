/**
 * Örnek ürün verisi üretici. Ürün adları/açıklamaları bu proje için yazılmış kurgusal içeriktir.
 */
import type {
  Campaign,
  ColorVariant,
  Gender,
  Product,
  ProductBadge,
  ProductKind,
  ProductTag,
  SizeStock,
  SportBranch,
} from '../../types'
import { COLORS } from './catalog'
import type { Random } from './random'
import { BADGE_EN, CARE_APPAREL_EN, CARE_OTHER_EN, COLOR_EN, FIT_EN, KIND_TEXT_EN, MATERIAL_EN, PRODUCT_NAME_EN, need } from './en'
import { slugify } from './random'

type SizeSet = 'adult' | 'women' | 'kids' | 'baby' | 'slipper' | 'std'

interface Template {
  name: string
  /** Renk adı ürün adının başına eklensin mi? */
  colorInName: boolean
  kind: ProductKind
  variant?: string
  gender: Gender
  branch?: SportBranch
  category: string
  brand: string
  price: number
  colors: string[]
  sizes: SizeSet
  campaigns?: string[]
  tags?: ProductTag[]
  customizable?: boolean
  /** Liste indirimi (0-1) — eski fiyat gösterilir */
  listingDiscount?: number
  /** Kaç gün önce eklendi */
  ageDays: number
  /** 0-1 popülerlik (satış/favori sayısını etkiler) */
  popularity: number
  material: string
  fit?: string
}

const SIZE_SETS: Record<SizeSet, string[]> = {
  adult: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
  women: ['XS', 'S', 'M', 'L', 'XL'],
  kids: ['5-6 Yaş', '7-8 Yaş', '9-10 Yaş', '11-12 Yaş', '13-14 Yaş'],
  baby: ['6-9 Ay', '9-12 Ay', '12-18 Ay', '18-24 Ay'],
  slipper: ['36-37', '38-39', '40-41', '42-43', '44-45'],
  std: ['Standart'],
}

const T = (t: Template) => t

export const TEMPLATES: Template[] = [
  // --- Futbol formaları (Arena Pro) ---
  T({ name: '26/27 Çubuklu İç Saha Forması', colorInName: false, kind: 'jersey', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'arena-pro', price: 3999, colors: ['cubuklu'], sizes: 'adult', campaigns: ['forma-festivali'], customizable: true, ageDays: 4, popularity: 1, material: '%100 geri dönüştürülmüş polyester', fit: 'Dar kesim (Slim Fit)' }),
  T({ name: '26/27 Çubuklu Uzun Kollu Forma', colorInName: false, kind: 'jersey', variant: 'long', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'arena-pro', price: 4499, colors: ['cubuklu'], sizes: 'adult', campaigns: ['forma-festivali'], customizable: true, ageDays: 6, popularity: 0.7, material: '%100 geri dönüştürülmüş polyester', fit: 'Dar kesim (Slim Fit)' }),
  T({ name: '26/27 Lacivert Deplasman Forması', colorInName: false, kind: 'jersey', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'arena-pro', price: 3999, colors: ['lacivert'], sizes: 'adult', campaigns: ['forma-festivali'], customizable: true, ageDays: 5, popularity: 0.85, material: '%100 geri dönüştürülmüş polyester', fit: 'Dar kesim (Slim Fit)' }),
  T({ name: '26/27 Beyaz Üçüncü Forma', colorInName: false, kind: 'jersey', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'arena-pro', price: 3999, colors: ['beyaz'], sizes: 'adult', campaigns: ['forma-festivali'], customizable: true, ageDays: 3, popularity: 0.75, material: '%100 geri dönüştürülmüş polyester', fit: 'Dar kesim (Slim Fit)' }),
  T({ name: '26/27 Kaleci Forması', colorInName: true, kind: 'jersey', variant: 'long', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'arena-pro', price: 3799, colors: ['siyah', 'gri'], sizes: 'adult', campaigns: ['forma-festivali'], customizable: true, ageDays: 9, popularity: 0.35, material: '%100 polyester, dirsek bölgesinde dolgulu panel', fit: 'Normal kesim (Regular Fit)' }),
  T({ name: '26/27 Çubuklu Kadın Forma', colorInName: false, kind: 'jersey', gender: 'kadin', branch: 'futbol', category: 'kadin-futbol-forma', brand: 'arena-pro', price: 3799, colors: ['cubuklu'], sizes: 'women', campaigns: ['forma-festivali'], customizable: true, ageDays: 4, popularity: 0.7, material: '%100 geri dönüştürülmüş polyester', fit: 'Kadın kesim' }),
  T({ name: '26/27 Lacivert Kadın Deplasman Forması', colorInName: false, kind: 'jersey', gender: 'kadin', branch: 'futbol', category: 'kadin-futbol-forma', brand: 'arena-pro', price: 3799, colors: ['lacivert'], sizes: 'women', campaigns: ['forma-festivali'], customizable: true, ageDays: 5, popularity: 0.5, material: '%100 geri dönüştürülmüş polyester', fit: 'Kadın kesim' }),
  T({ name: '26/27 Çubuklu Çocuk Forması', colorInName: false, kind: 'jersey', gender: 'cocuk', branch: 'futbol', category: 'cocuk-futbol-forma', brand: 'arena-pro', price: 2999, colors: ['cubuklu'], sizes: 'kids', campaigns: ['forma-festivali'], customizable: true, ageDays: 4, popularity: 0.9, material: '%100 polyester', fit: 'Normal kesim' }),
  T({ name: '26/27 Lacivert Çocuk Forması', colorInName: false, kind: 'jersey', gender: 'cocuk', branch: 'futbol', category: 'cocuk-futbol-forma', brand: 'arena-pro', price: 2999, colors: ['lacivert'], sizes: 'kids', campaigns: ['forma-festivali'], customizable: true, ageDays: 5, popularity: 0.6, material: '%100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Çubuklu Mini Forma Seti', colorInName: false, kind: 'babybody', gender: 'cocuk', branch: 'futbol', category: 'cocuk-giyim-bebek', brand: 'minik-taraftar', price: 2499, colors: ['cubuklu'], sizes: 'baby', campaigns: ['forma-festivali'], ageDays: 7, popularity: 0.65, material: '%95 pamuk, %5 elastan' }),
  T({ name: 'Retro Çubuklu Forma', colorInName: false, kind: 'jersey', variant: 'long', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'sari-seri', price: 2499.95, colors: ['cubuklu'], sizes: 'adult', tags: ['online-exclusive'], ageDays: 30, popularity: 0.55, material: '%100 pamuk pike', fit: 'Rahat kesim' }),
  T({ name: 'Retro Polo Forma', colorInName: true, kind: 'tshirt', variant: 'polo', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'sari-seri', price: 1999.95, colors: ['sari', 'lacivert'], sizes: 'adult', ageDays: 40, popularity: 0.4, material: '%100 pamuk pike', fit: 'Rahat kesim' }),
  // --- Basketbol & voleybol ---
  T({ name: 'Basketbol Maç Forması', colorInName: true, kind: 'tank', gender: 'erkek', branch: 'basketbol', category: 'erkek-basketbol-forma', brand: 'arena-pro', price: 2999, colors: ['lacivert', 'sari'], sizes: 'adult', customizable: true, ageDays: 12, popularity: 0.5, material: '%100 polyester mesh', fit: 'Bol kesim' }),
  T({ name: 'Kadın Basketbol Forması', colorInName: true, kind: 'tank', gender: 'kadin', branch: 'basketbol', category: 'kadin-basketbol-forma', brand: 'arena-pro', price: 2799, colors: ['lacivert'], sizes: 'women', customizable: true, ageDays: 14, popularity: 0.3, material: '%100 polyester mesh', fit: 'Kadın kesim' }),
  T({ name: 'Kadın Voleybol Maç Forması', colorInName: true, kind: 'jersey', gender: 'kadin', branch: 'voleybol', category: 'kadin-voleybol-forma', brand: 'arena-pro', price: 2499, colors: ['sari', 'lacivert'], sizes: 'women', customizable: true, ageDays: 16, popularity: 0.45, material: '%88 polyester, %12 elastan', fit: 'Dar kesim' }),
  T({ name: 'Erkek Voleybol Maç Forması', colorInName: true, kind: 'jersey', gender: 'erkek', branch: 'voleybol', category: 'erkek-voleybol-forma', brand: 'arena-pro', price: 2499, colors: ['lacivert'], sizes: 'adult', customizable: true, ageDays: 18, popularity: 0.25, material: '%88 polyester, %12 elastan', fit: 'Dar kesim' }),
  // --- Antrenman ---
  T({ name: 'Antrenman Tişörtü', colorInName: true, kind: 'tshirt', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-antrenman', brand: 'arena-pro', price: 1799, colors: ['lacivert', 'sari'], sizes: 'adult', ageDays: 10, popularity: 0.55, material: '%100 polyester, nem emici', fit: 'Normal kesim' }),
  T({ name: 'Antrenman Eşofman Altı', colorInName: true, kind: 'pants', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-antrenman', brand: 'arena-pro', price: 2299, colors: ['lacivert'], sizes: 'adult', ageDays: 11, popularity: 0.5, material: '%100 polyester', fit: 'Dar paça' }),
  T({ name: 'Antrenman Sweatshirt', colorInName: true, kind: 'sweatshirt', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-antrenman', brand: 'arena-pro', price: 2799, colors: ['lacivert', 'gri'], sizes: 'adult', ageDays: 13, popularity: 0.45, material: '%100 polyester, içi şardonlu', fit: 'Normal kesim' }),
  T({ name: 'Antrenman Ceketi', colorInName: true, kind: 'jacket', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-antrenman', brand: 'arena-pro', price: 3299, colors: ['lacivert'], sizes: 'adult', ageDays: 15, popularity: 0.4, material: '%100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Çocuk Antrenman Tişörtü', colorInName: true, kind: 'tshirt', gender: 'cocuk', branch: 'futbol', category: 'cocuk-futbol-antrenman', brand: 'arena-pro', price: 1199, colors: ['sari', 'lacivert'], sizes: 'kids', ageDays: 12, popularity: 0.35, material: '%100 polyester', fit: 'Normal kesim' }),
  // --- Erkek günlük giyim ---
  T({ name: 'Nakış Logolu Erkek Sweatshirt', colorInName: true, kind: 'sweatshirt', gender: 'erkek', category: 'erkek-giyim-ust-giyim', brand: 'tribun-originals', price: 4999.95, colors: ['lacivert', 'ekru'], sizes: 'adult', tags: ['bestseller'], ageDays: 25, popularity: 0.95, material: '%80 pamuk, %20 polyester', fit: 'Normal kesim' }),
  T({ name: 'Kolej Peluş Erkek Sweatshirt', colorInName: true, kind: 'sweatshirt', variant: 'college', gender: 'erkek', category: 'erkek-giyim-ust-giyim', brand: 'tribun-originals', price: 5299.95, colors: ['lacivert', 'ekru'], sizes: 'adult', campaigns: ['sepette-yuzde-40'], ageDays: 8, popularity: 0.8, material: '%100 polyester peluş', fit: 'Rahat kesim' }),
  T({ name: 'Kapüşonlu Erkek Sweatshirt', colorInName: true, kind: 'hoodie', gender: 'erkek', category: 'erkek-giyim-ust-giyim', brand: 'tribun-originals', price: 3999.95, colors: ['lacivert', 'gri', 'sari'], sizes: 'adult', campaigns: ['sezon-indirimi'], listingDiscount: 0.4, ageDays: 35, popularity: 0.75, material: '%70 pamuk, %30 polyester', fit: 'Normal kesim' }),
  T({ name: 'Basic Logo Erkek Tişört', colorInName: true, kind: 'tshirt', gender: 'erkek', category: 'erkek-giyim-ust-giyim', brand: 'tribun-originals', price: 999.95, colors: ['beyaz', 'lacivert', 'sari'], sizes: 'adult', tags: ['bestseller'], ageDays: 45, popularity: 0.85, material: '%100 pamuk', fit: 'Normal kesim' }),
  T({ name: 'Çubuk Detaylı Erkek Polo Tişört', colorInName: true, kind: 'tshirt', variant: 'polo', gender: 'erkek', category: 'erkek-giyim-ust-giyim', brand: 'lacivert-line', price: 1499.95, colors: ['lacivert', 'beyaz'], sizes: 'adult', ageDays: 50, popularity: 0.4, material: '%100 pamuk pike', fit: 'Dar kesim' }),
  T({ name: 'Kapitone Erkek Mont', colorInName: true, kind: 'jacket', variant: 'quilted', gender: 'erkek', category: 'erkek-giyim-dis-giyim', brand: 'lacivert-line', price: 6999.95, colors: ['lacivert', 'siyah'], sizes: 'adult', campaigns: ['sezon-indirimi'], listingDiscount: 0.4, ageDays: 28, popularity: 0.6, material: 'Dış: %100 naylon, Dolgu: %100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Full Zip Erkek Sweatshirt', colorInName: true, kind: 'jacket', gender: 'erkek', category: 'erkek-giyim-dis-giyim', brand: 'lacivert-line', price: 4299.95, colors: ['lacivert'], sizes: 'adult', ageDays: 6, popularity: 0.55, material: '%60 pamuk, %40 polyester', fit: 'Normal kesim' }),
  T({ name: 'Şişme Erkek Yelek', colorInName: true, kind: 'jacket', variant: 'vest', gender: 'erkek', category: 'erkek-giyim-dis-giyim', brand: 'lacivert-line', price: 3499.95, colors: ['lacivert', 'gri'], sizes: 'adult', ageDays: 33, popularity: 0.3, material: 'Dış: %100 naylon, Dolgu: %100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Erkek Eşofman Altı', colorInName: true, kind: 'pants', gender: 'erkek', category: 'erkek-giyim-alt-giyim', brand: 'tribun-originals', price: 1999.95, colors: ['lacivert', 'gri'], sizes: 'adult', campaigns: ['sezon-indirimi'], listingDiscount: 0.4, ageDays: 38, popularity: 0.55, material: '%80 pamuk, %20 polyester', fit: 'Rahat kesim' }),
  T({ name: 'Erkek Şort', colorInName: true, kind: 'shorts', gender: 'erkek', category: 'erkek-giyim-alt-giyim', brand: 'tribun-originals', price: 1299.95, colors: ['lacivert', 'beyaz'], sizes: 'adult', ageDays: 70, popularity: 0.25, material: '%100 pamuk', fit: 'Normal kesim' }),
  // --- Kadın günlük giyim ---
  T({ name: 'Peluş Oversize Kadın Sweatshirt', colorInName: true, kind: 'sweatshirt', gender: 'kadin', category: 'kadin-giyim-ust-giyim', brand: 'tribun-originals', price: 4499.95, colors: ['ekru', 'lacivert'], sizes: 'women', campaigns: ['sepette-yuzde-40'], ageDays: 7, popularity: 0.8, material: '%100 polyester peluş', fit: 'Oversize' }),
  T({ name: 'Kapüşonlu Kadın Sweatshirt', colorInName: true, kind: 'hoodie', gender: 'kadin', category: 'kadin-giyim-ust-giyim', brand: 'tribun-originals', price: 3999.95, colors: ['lacivert', 'sari'], sizes: 'women', campaigns: ['sezon-indirimi'], listingDiscount: 0.4, ageDays: 34, popularity: 0.6, material: '%70 pamuk, %30 polyester', fit: 'Normal kesim' }),
  T({ name: 'Crop Kadın Tişört', colorInName: true, kind: 'tshirt', gender: 'kadin', category: 'kadin-giyim-ust-giyim', brand: 'tribun-originals', price: 899.95, colors: ['beyaz', 'sari'], sizes: 'women', ageDays: 60, popularity: 0.45, material: '%100 pamuk', fit: 'Crop' }),
  T({ name: 'Reflektör Logolu Kadın Ceket', colorInName: true, kind: 'jacket', gender: 'kadin', category: 'kadin-giyim-dis-giyim', brand: 'lacivert-line', price: 4999.95, colors: ['lacivert'], sizes: 'women', tags: ['bestseller'], ageDays: 9, popularity: 0.7, material: '%100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Şişme Kadın Yelek', colorInName: true, kind: 'jacket', variant: 'vest', gender: 'kadin', category: 'kadin-giyim-dis-giyim', brand: 'lacivert-line', price: 3799.95, colors: ['ekru', 'lacivert'], sizes: 'women', campaigns: ['sezon-indirimi'], listingDiscount: 0.4, ageDays: 31, popularity: 0.35, material: 'Dış: %100 naylon, Dolgu: %100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Kadın Tayt', colorInName: true, kind: 'pants', gender: 'kadin', category: 'kadin-giyim-alt-giyim', brand: 'tribun-originals', price: 1499.95, colors: ['lacivert', 'siyah'], sizes: 'women', ageDays: 55, popularity: 0.4, material: '%87 polyamid, %13 elastan', fit: 'Dar kesim' }),
  // --- Çocuk ---
  T({ name: 'Çocuk Kapüşonlu Sweatshirt', colorInName: true, kind: 'hoodie', gender: 'cocuk', category: 'cocuk-giyim-ust-giyim', brand: 'minik-taraftar', price: 1899.95, colors: ['sari', 'lacivert'], sizes: 'kids', tags: ['bestseller'], ageDays: 20, popularity: 0.75, material: '%80 pamuk, %20 polyester', fit: 'Normal kesim' }),
  T({ name: 'Çocuk Logo Tişört', colorInName: true, kind: 'tshirt', gender: 'cocuk', category: 'cocuk-giyim-ust-giyim', brand: 'minik-taraftar', price: 599.95, colors: ['sari', 'beyaz'], sizes: 'kids', ageDays: 48, popularity: 0.5, material: '%100 pamuk', fit: 'Normal kesim' }),
  T({ name: 'Çocuk Pijama Takımı', colorInName: true, kind: 'sweatshirt', gender: 'cocuk', category: 'cocuk-giyim-ust-giyim', brand: 'minik-taraftar', price: 2199.95, colors: ['cubuklu'], sizes: 'kids', tags: ['gift'], ageDays: 15, popularity: 0.65, material: '%100 pamuk', fit: 'Rahat kesim' }),
  T({ name: 'Çocuk Eşofman Altı', colorInName: true, kind: 'pants', gender: 'cocuk', category: 'cocuk-giyim-alt-giyim', brand: 'minik-taraftar', price: 999.95, colors: ['lacivert'], sizes: 'kids', ageDays: 42, popularity: 0.3, material: '%80 pamuk, %20 polyester', fit: 'Rahat kesim' }),
  T({ name: 'Çocuk Mont', colorInName: true, kind: 'jacket', variant: 'quilted', gender: 'cocuk', category: 'cocuk-giyim-dis-giyim', brand: 'minik-taraftar', price: 2999.95, colors: ['lacivert', 'sari'], sizes: 'kids', campaigns: ['sezon-indirimi'], listingDiscount: 0.4, ageDays: 26, popularity: 0.45, material: 'Dış: %100 naylon, Dolgu: %100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Bebek Zıbın', colorInName: true, kind: 'babybody', gender: 'cocuk', category: 'cocuk-giyim-bebek', brand: 'minik-taraftar', price: 799.95, colors: ['sari', 'beyaz', 'lacivert'], sizes: 'baby', tags: ['gift'], ageDays: 22, popularity: 0.55, material: '%100 organik pamuk' }),
  // --- Aksesuar ---
  T({ name: 'Çubuklu Taraftar Atkısı', colorInName: false, kind: 'scarf', gender: 'unisex', category: 'aksesuar-atki-sal', brand: 'derbi-wear', price: 599.95, colors: ['cubuklu'], sizes: 'std', campaigns: ['sepette-yuzde-40'], tags: ['bestseller', 'gift'], ageDays: 18, popularity: 0.9, material: '%100 akrilik' }),
  T({ name: 'Dokuma Logo Atkı', colorInName: true, kind: 'scarf', gender: 'unisex', category: 'aksesuar-atki-sal', brand: 'derbi-wear', price: 499.95, colors: ['lacivert', 'sari'], sizes: 'std', campaigns: ['sepette-yuzde-40'], ageDays: 21, popularity: 0.6, material: '%100 akrilik dokuma' }),
  T({ name: 'Efsane Yıllar Dokuma Atkı', colorInName: true, kind: 'scarf', variant: 'retro', gender: 'unisex', category: 'aksesuar-atki-sal', brand: 'sari-seri', price: 599.95, colors: ['sari', 'lacivert'], sizes: 'std', tags: ['gift'], ageDays: 16, popularity: 0.5, material: '%100 akrilik dokuma' }),
  T({ name: 'Ponponlu Bere', colorInName: true, kind: 'beanie', gender: 'unisex', category: 'aksesuar-bere-sapka', brand: 'derbi-wear', price: 449.95, colors: ['lacivert', 'sari', 'cubuklu'], sizes: 'std', campaigns: ['sepette-yuzde-40'], ageDays: 14, popularity: 0.7, material: '%100 akrilik örme' }),
  T({ name: 'Logo İşlemeli Şapka', colorInName: true, kind: 'cap', gender: 'unisex', category: 'aksesuar-bere-sapka', brand: 'derbi-wear', price: 599.95, colors: ['lacivert', 'beyaz', 'siyah'], sizes: 'std', ageDays: 52, popularity: 0.55, material: '%100 pamuk, ayarlanabilir arka bant' }),
  T({ name: 'Metal Logo Anahtarlık', colorInName: true, kind: 'keychain', gender: 'unisex', category: 'aksesuar-anahtarlik', brand: 'stadyum-gear', price: 199.95, colors: ['lacivert', 'cubuklu'], sizes: 'std', campaigns: ['hediyelik-3-al-2-ode'], tags: ['gift'], ageDays: 27, popularity: 0.65, material: 'Çinko alaşım, mineli' }),
  T({ name: 'Deri Taraftar Bileklik', colorInName: true, kind: 'bracelet', gender: 'unisex', category: 'aksesuar-bileklik-saat', brand: 'stadyum-gear', price: 349.95, colors: ['lacivert'], sizes: 'std', tags: ['gift'], ageDays: 44, popularity: 0.3, material: 'Hakiki deri, paslanmaz çelik klips' }),
  T({ name: 'Analog Kol Saati', colorInName: true, kind: 'watch', gender: 'unisex', category: 'aksesuar-bileklik-saat', brand: 'stadyum-gear', price: 2499.95, colors: ['lacivert', 'siyah'], sizes: 'std', tags: ['gift'], ageDays: 64, popularity: 0.35, material: 'Paslanmaz çelik kasa, silikon kordon, 3 ATM' }),
  T({ name: 'Taraftar Bayrağı 100x150', colorInName: false, kind: 'flag', gender: 'unisex', category: 'aksesuar-bayrak', brand: 'derbi-wear', price: 399.95, colors: ['cubuklu'], sizes: 'std', tags: ['bestseller'], ageDays: 80, popularity: 0.6, material: 'Saten polyester, dikişli kenar' }),
  T({ name: 'Logo Bayrak 70x105', colorInName: true, kind: 'flag', gender: 'unisex', category: 'aksesuar-bayrak', brand: 'derbi-wear', price: 249.95, colors: ['lacivert', 'sari'], sizes: 'std', ageDays: 90, popularity: 0.3, material: 'Saten polyester' }),
  T({ name: 'Sırt Çantası', colorInName: true, kind: 'backpack', gender: 'unisex', category: 'aksesuar-canta', brand: 'stadyum-gear', price: 1799.95, colors: ['lacivert', 'siyah'], sizes: 'std', ageDays: 24, popularity: 0.5, material: '%100 polyester, laptop bölmeli' }),
  T({ name: 'Telefon Kılıfı', colorInName: true, kind: 'phonecase', gender: 'unisex', category: 'aksesuar-telefon', brand: 'stadyum-gear', price: 349.95, colors: ['lacivert', 'sari', 'cubuklu'], sizes: 'std', tags: ['online-exclusive'], ageDays: 36, popularity: 0.45, material: 'Darbe emici silikon' }),
  T({ name: 'Taraftar Terlik', colorInName: true, kind: 'slippers', gender: 'unisex', category: 'aksesuar-ayakkabi-terlik', brand: 'stadyum-gear', price: 699.95, colors: ['lacivert', 'sari'], sizes: 'slipper', ageDays: 75, popularity: 0.35, material: 'EVA taban' }),
  // --- Ev / yaşam ---
  T({ name: 'Logo Baskılı Kupa', colorInName: true, kind: 'mug', gender: 'unisex', category: 'ev-yasam-mutfak', brand: 'kupa-home', price: 249.95, colors: ['beyaz', 'lacivert'], sizes: 'std', campaigns: ['hediyelik-3-al-2-ode'], tags: ['gift', 'bestseller'], ageDays: 19, popularity: 0.8, material: 'Porselen, 330 ml, bulaşık makinesinde yıkanabilir' }),
  T({ name: 'Çubuklu Kupa', colorInName: false, kind: 'mug', gender: 'unisex', category: 'ev-yasam-mutfak', brand: 'kupa-home', price: 299.95, colors: ['cubuklu'], sizes: 'std', campaigns: ['hediyelik-3-al-2-ode'], tags: ['gift'], ageDays: 29, popularity: 0.55, material: 'Porselen, 350 ml' }),
  T({ name: 'Kalpli Peluş Oyuncak Ayı', colorInName: false, kind: 'teddy', gender: 'unisex', category: 'ev-yasam-hobi', brand: 'minik-taraftar', price: 2999.95, colors: ['sari'], sizes: 'std', tags: ['gift', 'bestseller'], ageDays: 17, popularity: 0.85, material: 'Peluş kumaş, 40 cm' }),
  T({ name: 'Antrenman Topu No:5', colorInName: true, kind: 'ball', gender: 'unisex', category: 'ev-yasam-hobi', brand: 'arena-pro', price: 899.95, colors: ['beyaz', 'sari'], sizes: 'std', ageDays: 41, popularity: 0.45, material: 'Termo bağlantılı TPU yüzey, 5 numara' }),
  T({ name: 'Mini Top', colorInName: true, kind: 'ball', gender: 'unisex', category: 'ev-yasam-hobi', brand: 'arena-pro', price: 399.95, colors: ['lacivert'], sizes: 'std', tags: ['gift'], ageDays: 58, popularity: 0.3, material: 'PVC yüzey, 1 numara' }),
  T({ name: 'Taraftar Kırlent', colorInName: true, kind: 'pillow', gender: 'unisex', category: 'ev-yasam-ev-tekstili', brand: 'kupa-home', price: 549.95, colors: ['cubuklu', 'lacivert'], sizes: 'std', ageDays: 47, popularity: 0.35, material: 'Kadife kılıf, elyaf dolgu, 45x45 cm' }),
  T({ name: 'Banyo Havlusu', colorInName: true, kind: 'towel', gender: 'unisex', category: 'ev-yasam-ev-tekstili', brand: 'kupa-home', price: 699.95, colors: ['lacivert', 'sari'], sizes: 'std', ageDays: 62, popularity: 0.3, material: '%100 pamuk, 70x140 cm' }),
  T({ name: 'Spiralli Defter', colorInName: true, kind: 'notebook', gender: 'unisex', category: 'ev-yasam-kirtasiye', brand: 'kupa-home', price: 149.95, colors: ['lacivert', 'sari'], sizes: 'std', campaigns: ['hediyelik-3-al-2-ode'], tags: ['gift'], ageDays: 33, popularity: 0.4, material: 'A5, 100 yaprak, çizgili' }),
  T({ name: 'Köpek Bandanası', colorInName: true, kind: 'pet', gender: 'unisex', category: 'ev-yasam-pet', brand: 'patifan', price: 249.95, colors: ['sari', 'cubuklu'], sizes: 'std', ageDays: 23, popularity: 0.35, material: '%100 pamuk, ayarlanabilir' }),
  // --- Outlet (geçen sezon) ---
  T({ name: '25/26 Çubuklu Forma', colorInName: false, kind: 'jersey', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'arena-pro', price: 3999, colors: ['cubuklu'], sizes: 'adult', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.6, ageDays: 300, popularity: 0.6, material: '%100 polyester', fit: 'Dar kesim' }),
  T({ name: '25/26 Deplasman Forması', colorInName: false, kind: 'jersey', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-forma', brand: 'arena-pro', price: 3999, colors: ['beyaz'], sizes: 'adult', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.55, ageDays: 310, popularity: 0.4, material: '%100 polyester', fit: 'Dar kesim' }),
  T({ name: '25/26 Kadın Çubuklu Forma', colorInName: false, kind: 'jersey', gender: 'kadin', branch: 'futbol', category: 'kadin-futbol-forma', brand: 'arena-pro', price: 3599, colors: ['cubuklu'], sizes: 'women', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.55, ageDays: 305, popularity: 0.35, material: '%100 polyester', fit: 'Kadın kesim' }),
  T({ name: '25/26 Çocuk Forması', colorInName: true, kind: 'jersey', gender: 'cocuk', branch: 'futbol', category: 'cocuk-futbol-forma', brand: 'arena-pro', price: 2799, colors: ['lacivert'], sizes: 'kids', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.6, ageDays: 300, popularity: 0.3, material: '%100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Geçen Sezon Antrenman Ceketi', colorInName: true, kind: 'jacket', gender: 'erkek', branch: 'futbol', category: 'erkek-futbol-antrenman', brand: 'arena-pro', price: 3299, colors: ['lacivert', 'siyah'], sizes: 'adult', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.5, ageDays: 280, popularity: 0.35, material: '%100 polyester', fit: 'Normal kesim' }),
  T({ name: 'Outlet Basic Sweatshirt', colorInName: true, kind: 'sweatshirt', gender: 'erkek', category: 'erkek-giyim-ust-giyim', brand: 'tribun-originals', price: 2499.95, colors: ['gri', 'lacivert'], sizes: 'adult', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.5, ageDays: 260, popularity: 0.3, material: '%80 pamuk, %20 polyester', fit: 'Normal kesim' }),
  T({ name: 'Outlet Kadın Tişört', colorInName: true, kind: 'tshirt', gender: 'kadin', category: 'kadin-giyim-ust-giyim', brand: 'tribun-originals', price: 899.95, colors: ['lacivert', 'gri'], sizes: 'women', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.5, ageDays: 250, popularity: 0.25, material: '%100 pamuk', fit: 'Normal kesim' }),
  T({ name: 'Outlet Örme Bere', colorInName: true, kind: 'beanie', gender: 'unisex', category: 'aksesuar-bere-sapka', brand: 'derbi-wear', price: 399.95, colors: ['gri'], sizes: 'std', campaigns: ['outlet'], tags: ['outlet'], listingDiscount: 0.5, ageDays: 270, popularity: 0.25, material: '%100 akrilik' }),
]

const KIND_TEXT: Record<ProductKind, { type: string, intro: string }> = {
  jersey: { type: 'forma', intro: 'Maç günü ve tribün için tasarlanan, ter atan teknik kumaşlı forma.' },
  tank: { type: 'forma', intro: 'Hareket özgürlüğü için kolsuz kesim, file dokulu basketbol forması.' },
  tshirt: { type: 'tişört', intro: 'Günlük kullanıma uygun, yumuşak dokulu ve nefes alan tişört.' },
  sweatshirt: { type: 'sweatshirt', intro: 'Serin günler için içi yumuşak, rahat kalıplı sweatshirt.' },
  hoodie: { type: 'kapüşonlu sweatshirt', intro: 'Ayarlanabilir kapüşonu ve kanguru cebiyle günlük kapüşonlu.' },
  jacket: { type: 'ceket', intro: 'Rüzgara karşı koruyan, fermuarlı ve hafif dış giyim ürünü.' },
  pants: { type: 'eşofman altı', intro: 'Belden ayarlanabilir, yan şeritli rahat eşofman altı.' },
  shorts: { type: 'şort', intro: 'Sıcak günler ve antrenmanlar için hafif şort.' },
  scarf: { type: 'atkı', intro: 'Tribünün vazgeçilmezi, iki yüzü desenli taraftar atkısı.' },
  beanie: { type: 'bere', intro: 'Kış maçları için sıcak tutan, kıvrık bantlı örme bere.' },
  cap: { type: 'şapka', intro: 'Ön yüzü işlemeli, arkadan ayarlanabilir şapka.' },
  mug: { type: 'kupa', intro: 'Sabah kahvesini maç keyfine dönüştüren baskılı kupa.' },
  keychain: { type: 'anahtarlık', intro: 'Anahtarlarınıza taraftar dokunuşu katan metal anahtarlık.' },
  ball: { type: 'top', intro: 'Bahçede, sahada ve parkta kullanılabilecek dayanıklı top.' },
  teddy: { type: 'peluş oyuncak', intro: 'Göğsünde iki renkli kalbi olan sevimli peluş ayı.' },
  flag: { type: 'bayrak', intro: 'Balkon ve tribün için canlı renkli taraftar bayrağı.' },
  backpack: { type: 'sırt çantası', intro: 'Laptop bölmeli, okul ve iş için günlük sırt çantası.' },
  towel: { type: 'havlu', intro: 'Yüksek emicilikli, yumuşak dokulu banyo havlusu.' },
  phonecase: { type: 'telefon kılıfı', intro: 'Telefonunuzu darbelere karşı koruyan desenli kılıf.' },
  notebook: { type: 'defter', intro: 'Ders ve not almak için spiralli, çizgili defter.' },
  pet: { type: 'pet ürünü', intro: 'Patili dostunuz için rahat ve ayarlanabilir bandana.' },
  babybody: { type: 'bebek zıbını', intro: 'Hassas bebek cildi için yumuşak, çıtçıtlı zıbın.' },
  slippers: { type: 'terlik', intro: 'Hafif ve kaymaz tabanlı ev/plaj terliği.' },
  bracelet: { type: 'bileklik', intro: 'Günlük kombinlere uyan, ayarlanabilir taraftar bilekliği.' },
  pillow: { type: 'kırlent', intro: 'Koltuğunuza renk katan, fermuarlı kılıflı kırlent.' },
  watch: { type: 'kol saati', intro: 'Su geçirmez kasalı, sade kadranlı analog kol saati.' },
}

const APPAREL_KINDS: ProductKind[] = ['jersey', 'tank', 'tshirt', 'sweatshirt', 'hoodie', 'jacket', 'pants', 'shorts', 'babybody']

const CARE_APPAREL = [
  '30°C\'de, benzer renklerle ters yüz edilerek yıkanmalıdır.',
  'Ağartıcı kullanılmamalıdır.',
  'Kurutma makinesinde kurutulmamalıdır.',
  'Baskılı bölgeler ütülenmemelidir.',
  'Kuru temizleme önerilmez.',
]
const CARE_OTHER = ['Nemli bezle silinerek temizlenebilir.', 'Doğrudan güneş ışığından uzak tutulması önerilir.']

function roundPrice(value: number): number {
  return Math.max(9.95, Math.round(value / 10) * 10 - 0.05)
}

export interface GeneratedImageJob {
  file: string
  kind: ProductKind
  colorCode: string
  view: 'front' | 'back' | 'detail'
  variant?: string
  number?: string
}

/** Ürün + İngilizce karşılıkları (API `?lang=en` için) */
export type LocalizedProduct = Product & { i18n: { en: Partial<Product> } }

export function generateProducts(rand: Random, campaigns: Campaign[], brands: Array<{ slug: string, name: string }>, categoryPaths: Map<string, string>) {
  const products: LocalizedProduct[] = []
  const imageJobs: GeneratedImageJob[] = []
  const campaignBySlug = new Map(campaigns.map(c => [c.slug, c]))
  const brandName = (slug: string) => brands.find(b => b.slug === slug)?.name ?? slug
  const now = new Date('2026-12-15T10:00:00+03:00').getTime()

  TEMPLATES.forEach((tpl, tplIndex) => {
    const groupId = `g${String(tplIndex + 1).padStart(3, '0')}`
    const groupProducts: LocalizedProduct[] = []

    tpl.colors.forEach((colorCode) => {
      const color = COLORS[colorCode]
      if (!color) throw new Error(`Renk tanımsız: ${colorCode}`)
      const id = `p${String(products.length + 1).padStart(3, '0')}`
      const name = tpl.colorInName
        ? `${colorCode === 'cubuklu' ? 'Sarı Lacivert Çubuklu' : color.name} ${tpl.name}`
        : tpl.name
      const slug = `${slugify(name)}-${id}`
      const colorEn = need(COLOR_EN, colorCode, 'renk')
      const baseEn = need(PRODUCT_NAME_EN, tpl.name, 'ürün adı')
      const nameEn = tpl.colorInName ? `${colorEn} ${baseEn}` : baseEn

      const tplCampaigns = (tpl.campaigns ?? []).map(s => campaignBySlug.get(s)).filter((c): c is Campaign => Boolean(c))
      const listing = tpl.listingDiscount ?? 0
      const price = listing > 0 ? roundPrice(tpl.price * (1 - listing)) : tpl.price
      const oldPrice = listing > 0 ? tpl.price : null
      const discountRate = oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0
      const cartDiscount = tplCampaigns.find(c => c.type === 'cart-discount')
      const cartDiscountRate = cartDiscount ? cartDiscount.rate : 0

      const badges: ProductBadge[] = []
      const badgesEn: ProductBadge[] = []
      if (cartDiscount) {
        badges.push({ type: 'cart-discount', label: `Sepette %${Math.round(cartDiscount.rate * 100)} İndirim` })
        badgesEn.push({ type: 'cart-discount', label: BADGE_EN.cartDiscount(Math.round(cartDiscount.rate * 100)) })
      }
      if (tplCampaigns.some(c => c.type === 'buy-x-pay-y')) {
        badges.push({ type: 'cart-discount', label: '3 Al 2 Öde' })
        badgesEn.push({ type: 'cart-discount', label: BADGE_EN.buyXPayY })
      }
      if (tpl.ageDays <= 10 && listing === 0) {
        badges.push({ type: 'new', label: 'Yeni' })
        badgesEn.push({ type: 'new', label: BADGE_EN.new })
      }
      if (tpl.tags?.includes('online-exclusive')) {
        badges.push({ type: 'online-exclusive', label: 'Online\'a Özel' })
        badgesEn.push({ type: 'online-exclusive', label: BADGE_EN.onlineExclusive })
      }
      if (tpl.customizable && badges.length < 2) {
        badges.push({ type: 'customizable', label: 'Kişiselleştirilebilir' })
        badgesEn.push({ type: 'customizable', label: BADGE_EN.customizable })
      }

      const sizes: SizeStock[] = SIZE_SETS[tpl.sizes].map(size => ({
        size,
        stock: rand.chance(0.1) ? 0 : rand.int(1, 25),
      }))
      if (sizes.every(s => s.stock === 0) && sizes[0]) sizes[0].stock = 3

      const popularityNoise = rand.next() * 0.3
      const popularity = Math.min(1, tpl.popularity + popularityNoise - 0.15)
      const reviewCount = Math.round(popularity * 180 + rand.int(0, 25))
      const rating = Math.round((3.7 + popularity * 1.1 + rand.next() * 0.25) * 10) / 10

      const imgs = [1, 2, 3].map(n => `/images/products/${slug}-${n}.svg`)
      const views = ['front', 'back', 'detail'] as const
      views.forEach((view, i) => {
        const file = imgs[i]
        if (file) imageJobs.push({ file, kind: tpl.kind, colorCode, view, variant: tpl.variant, number: tpl.kind === 'tank' ? '23' : undefined })
      })

      const text = KIND_TEXT[tpl.kind]
      const isApparel = APPAREL_KINDS.includes(tpl.kind)
      const tags: ProductTag[] = [...(tpl.tags ?? [])]
      if (tpl.ageDays <= 10 && !tags.includes('new')) tags.push('new')

      const textEn = KIND_TEXT_EN[tpl.kind]
      const hasModel = isApparel && tpl.gender !== 'cocuk'
      // Rastgele sayı çekme sırası önceki sürümle aynı tutulur (üretilen stok/puan değerleri değişmesin)
      const favoriteCount = Math.round(popularity * 420 + rand.int(0, 60))
      const salesCount = Math.round(popularity * 950 + rand.int(0, 120))
      const modelSize = hasModel ? rand.pick(['S', 'M', 'L']) : ''
      const modelHeight = hasModel ? rand.pick(['1,78', '1,82', '1,85', '1,88']) : ''
      const createdAt = new Date(now - tpl.ageDays * 86400000 - rand.int(0, 86400000)).toISOString()
      const colorOptionEn = { ...color, name: colorEn }

      const product: LocalizedProduct = {
        id,
        slug,
        name,
        brandSlug: tpl.brand,
        brandName: brandName(tpl.brand),
        price,
        oldPrice,
        discountRate,
        cartDiscountRate,
        image: imgs[0] ?? '',
        hoverImage: imgs[1] ?? null,
        badges: badges.slice(0, 2),
        rating: Math.min(5, rating),
        reviewCount,
        color,
        isCustomizable: Boolean(tpl.customizable),
        inStock: sizes.some(s => s.stock > 0),
        sku: `TS26${tpl.kind.slice(0, 2).toUpperCase()}${String(tplIndex + 1).padStart(3, '0')}-${colorCode.slice(0, 3).toUpperCase()}`,
        description: `${text.intro} ${color.name} renk seçeneğiyle sunulan bu ${text.type}, ${brandName(tpl.brand)} koleksiyonunun bir parçasıdır.${tpl.customizable ? ' Ürün sayfasından isim ve numara ekleyerek kişiselleştirebilirsiniz.' : ''}`,
        features: [
          `Kumaş / malzeme: ${tpl.material}`,
          ...(tpl.fit ? [`Kalıp: ${tpl.fit}`] : []),
          `Renk: ${color.name}`,
          `Ürün kodu ve stok bilgileri örnek veridir.`,
        ],
        care: isApparel ? CARE_APPAREL : CARE_OTHER,
        kind: tpl.kind,
        gender: tpl.gender,
        branch: tpl.branch ?? null,
        categorySlug: tpl.category,
        categoryPath: categoryPaths.get(tpl.category) ?? tpl.category,
        images: imgs.map((src, i) => ({ src, alt: `${name} - görsel ${i + 1}` })),
        sizes,
        colorVariants: [],
        groupId,
        tags,
        campaignSlugs: tpl.campaigns ?? [],
        favoriteCount,
        salesCount,
        modelInfo: hasModel ? `Modelin bedeni ${modelSize}, boyu ${modelHeight} m` : null,
        createdAt,
        i18n: {
          en: {
            name: nameEn,
            badges: badgesEn.slice(0, 2),
            color: colorOptionEn,
            description: `${textEn.intro} Offered in ${colorEn}, this ${textEn.type} is part of the ${brandName(tpl.brand)} collection.${tpl.customizable ? ' You can personalise it with a name and number on the product page.' : ''}`,
            features: [
              `Fabric / material: ${need(MATERIAL_EN, tpl.material, 'malzeme')}`,
              ...(tpl.fit ? [`Fit: ${need(FIT_EN, tpl.fit, 'kalıp')}`] : []),
              `Colour: ${colorEn}`,
              'Product code and stock information are sample data.',
            ],
            care: isApparel ? CARE_APPAREL_EN : CARE_OTHER_EN,
            images: imgs.map((src, i) => ({ src, alt: `${nameEn} - image ${i + 1}` })),
            modelInfo: hasModel ? `Model is wearing size ${modelSize}, height ${modelHeight.replace(',', '.')} m` : null,
          },
        },
      }
      groupProducts.push(product)
      products.push(product)
    })

    const variants: ColorVariant[] = groupProducts.map(p => ({ slug: p.slug, color: p.color, image: p.image }))
    const variantsEn: ColorVariant[] = groupProducts.map(p => ({ slug: p.slug, color: p.i18n.en.color ?? p.color, image: p.image }))
    groupProducts.forEach((p) => {
      p.colorVariants = variants
      p.i18n.en.colorVariants = variantsEn
    })
  })

  return { products, imageJobs }
}
