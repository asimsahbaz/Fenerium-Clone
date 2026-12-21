/**
 * Örnek veri + görsel üretici.
 *   npm run data:generate
 *
 * Çıktılar:
 *   server-api/data/*.json        -> Express API'nin veri kaynağı
 *   public/images/**.svg          -> ürün, kampanya, koleksiyon, oyuncu görselleri
 *
 * Not: Veriler seed'li rastgele üretildiği için her çalıştırmada aynı sonucu verir.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BANNERS,
  BRANDS,
  buildCategories,
  CAMPAIGNS,
  COLLECTIONS,
  COUPONS,
  FAQ,
  PLAYERS,
  POPULAR_TERMS,
  SHIPPING_OPTIONS,
  STORES,
} from './data/catalog'
import {
  BANNER_EN,
  BRAND_EN,
  CAMPAIGN_EN,
  CATEGORY_EN,
  COLLECTION_EN,
  COUPON_EN,
  FAQ_CATEGORY_EN,
  FAQ_EN,
  need,
  POPULAR_TERMS_EN,
  POSITION_EN,
  SHIPPING_EN,
  STORE_ADDRESS_EN,
  STORE_HOURS_EN,
} from './data/en'
import { generateProducts } from './data/products'
import { createRandom } from './data/random'
import {
  categoryBannerSvg,
  collectionSvg,
  cutoutSvg,
  faviconSvg,
  PALETTES,
  playerSvg,
  posterSvg,
  productSvg,
} from './data/svg'
import type { Palette } from './data/svg'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'server-api', 'data')
const imgDir = join(root, 'public', 'images')

function pal(code: string): Palette {
  const p = PALETTES[code]
  if (!p) throw new Error(`Palet yok: ${code}`)
  return p
}

function write(path: string, content: string) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

function writeJson(name: string, value: unknown) {
  write(join(dataDir, `${name}.json`), `${JSON.stringify(value, null, 2)}\n`)
}

const rand = createRandom(20261220)
const categories = buildCategories()
const categoryPaths = new Map(categories.map(c => [c.slug, c.path]))
const { products, imageJobs } = generateProducts(rand, CAMPAIGNS, BRANDS, categoryPaths)

// --- JSON (her kayıt `i18n.en` ile İngilizce karşılığını taşır; API ?lang=en ile birleştirir) ---
const en = <T>(item: T, override: Partial<T>) => ({ ...item, i18n: { en: override } })

rmSync(dataDir, { recursive: true, force: true })
writeJson('products', products)
writeJson('categories', categories.map((c) => {
  const [name, description] = need(CATEGORY_EN, c.slug, 'kategori')
  return en(c, { name, description })
}))
writeJson('brands', BRANDS.map(b => en(b, need(BRAND_EN, b.slug, 'marka'))))
writeJson('campaigns', CAMPAIGNS.map(c => en(c, { ...need(CAMPAIGN_EN, c.slug, 'kampanya'), poster: c.poster.replace('.svg', '.en.svg') })))
writeJson('banners', BANNERS.map((b) => {
  const { prices, ...text } = need(BANNER_EN, b.id, 'banner')
  return en(b, {
    ...text,
    prices: b.prices.map((p, i) => ({ ...p, ...(prices?.[i] ?? {}) })),
    image: b.image === '/images/hero/forma-sirt.svg' ? '/images/hero/forma-sirt.en.svg' : b.image,
  })
}))
writeJson('collections', COLLECTIONS.map(c => en(c, { title: need(COLLECTION_EN, c.slug, 'koleksiyon'), image: c.image.replace('.svg', '.en.svg') })))
writeJson('players', PLAYERS.map(p => en(p, { position: need(POSITION_EN, p.position, 'mevki') })))
writeJson('stores', STORES.map(s => en(s, { hours: STORE_HOURS_EN[s.hours] ?? s.hours, address: STORE_ADDRESS_EN[s.address] ?? s.address })))
writeJson('faq', FAQ.map(f => en(f, { ...need(FAQ_EN, f.id, 'SSS'), category: need(FAQ_CATEGORY_EN, f.category, 'SSS kategorisi') })))
writeJson('shipping-options', SHIPPING_OPTIONS.map(o => en(o, need(SHIPPING_EN, o.id, 'kargo'))))
writeJson('coupons', COUPONS.map(c => en(c, { description: need(COUPON_EN, c.code, 'kupon') })))
writeJson('search-terms', { tr: POPULAR_TERMS, en: POPULAR_TERMS_EN })

// --- Ürün görselleri ---
rmSync(join(imgDir, 'products'), { recursive: true, force: true })
for (const job of imageJobs) {
  const svg = productSvg(job.kind, pal(job.colorCode), job.view, {
    id: job.file.replace(/\W/g, ''),
    variant: job.variant,
    number: job.number,
  })
  write(join(root, 'public', job.file), svg)
}

// --- Hero (arka plansız) görseller ---
write(join(imgDir, 'hero', 'forma-cubuklu.svg'), cutoutSvg('jersey', pal('cubuklu'), { id: 'hero1' }))
write(join(imgDir, 'hero', 'hoodie-lacivert.svg'), cutoutSvg('hoodie', pal('lacivert'), { id: 'hero2' }))
write(join(imgDir, 'hero', 'forma-sirt.svg'), cutoutSvg('jersey', pal('cubuklu'), { id: 'hero3', back: true, name: 'ADIN BURAYA', number: '26' }))
write(join(imgDir, 'hero', 'forma-sirt.en.svg'), cutoutSvg('jersey', pal('cubuklu'), { id: 'hero3en', back: true, name: 'YOUR NAME', number: '26' }))
write(join(imgDir, 'hero', 'atki.svg'), cutoutSvg('scarf', pal('lacivert'), { id: 'hero4' }))

// --- Kampanya posterleri ---
write(join(imgDir, 'campaigns', 'forma-festivali.svg'), posterSvg(['26/27 SEZONU', 'ÇUBUKLU FORMA', 'VE GRUPLARINDA'], 'SEPETTE %20', 'jersey', pal('cubuklu'), 'royal'))
write(join(imgDir, 'campaigns', 'sezon-indirimi.svg'), posterSvg(['SONBAHAR-KIŞ', 'SEZONU TÜM', 'TEKSTİLDE'], 'NET %40', 'hoodie', pal('lacivert'), 'navy'))
write(join(imgDir, 'campaigns', 'sepette-yuzde-40.svg'), posterSvg(['SEÇİLİ ATKI', 'BERE VE', 'SWEATSHIRTLERDE'], 'SEPETTE %40', 'scarf', pal('cubuklu'), 'stripes'))
write(join(imgDir, 'campaigns', 'hediyelik-3-al-2-ode.svg'), posterSvg(['KUPA, ANAHTARLIK', 'VE DEFTERDE'], '3 AL 2 ÖDE', 'mug', pal('lacivert'), 'yellow'))
write(join(imgDir, 'campaigns', 'outlet.svg'), posterSvg(['GEÇEN SEZON', 'ÜRÜNLERİNDE', '%60\'A VARAN'], 'OUTLET', 'jersey', pal('beyaz'), 'dark'))
write(join(imgDir, 'campaigns', 'forma-festivali.en.svg'), posterSvg(['26/27 SEASON', 'STRIPED JERSEYS', 'AND KITS'], '20% OFF IN CART', 'jersey', pal('cubuklu'), 'royal'))
write(join(imgDir, 'campaigns', 'sezon-indirimi.en.svg'), posterSvg(['AUTUMN-WINTER', 'SEASON ALL', 'TEXTILES'], 'NET 40% OFF', 'hoodie', pal('lacivert'), 'navy'))
write(join(imgDir, 'campaigns', 'sepette-yuzde-40.en.svg'), posterSvg(['SELECTED SCARVES', 'BEANIES AND', 'SWEATSHIRTS'], '40% OFF IN CART', 'scarf', pal('cubuklu'), 'stripes'))
write(join(imgDir, 'campaigns', 'hediyelik-3-al-2-ode.en.svg'), posterSvg(['MUGS, KEYRINGS', 'AND NOTEBOOKS'], 'BUY 3 PAY 2', 'mug', pal('lacivert'), 'yellow'))
write(join(imgDir, 'campaigns', 'outlet.en.svg'), posterSvg(['LAST SEASON', 'PRODUCTS', 'UP TO 60% OFF'], 'OUTLET', 'jersey', pal('beyaz'), 'dark'))

// --- Koleksiyonlar ---
const collectionArt: Record<string, [Parameters<typeof collectionSvg>[1], string, [string, string]]> = {
  yildonumu: ['sweatshirt', 'lacivert', ['#5b4a2a', '#1b1408']],
  antrenman: ['jersey', 'lacivert', ['#2c6e49', '#0d2b1c']],
  tribun: ['hoodie', 'lacivert', ['#c9a227', '#6b5410']],
  retro: ['jersey', 'cubuklu', ['#7a2e1f', '#2a0e08']],
  basketbol: ['tank', 'sari', ['#1F3FA8', '#0a1650']],
  kis: ['beanie', 'lacivert', ['#4b6584', '#1e2a3a']],
}
for (const c of COLLECTIONS) {
  const art = collectionArt[c.slug]
  if (!art) continue
  write(join(imgDir, 'collections', `${c.slug}.svg`), collectionSvg(c.title.split(' ')[0]?.toLocaleUpperCase('tr-TR') ?? '', art[0], pal(art[1]), art[2]))
  const titleEn = need(COLLECTION_EN, c.slug, 'koleksiyon')
  write(join(imgDir, 'collections', `${c.slug}.en.svg`), collectionSvg(titleEn.split(' ')[0]?.toUpperCase() ?? '', art[0], pal(art[1]), art[2]))
}

// --- Oyuncular ---
for (const p of PLAYERS) {
  const surname = p.name.split(' ').slice(-1)[0] ?? p.name
  write(join(imgDir, 'players', `${p.number}.svg`), playerSvg(p.number, surname.toLocaleUpperCase('tr-TR'), pal(p.branch === 'basketbol' ? 'lacivert' : 'cubuklu')))
}

// --- Mobil menü kategori görselleri ---
const catArt: Record<string, [Parameters<typeof categoryBannerSvg>[0], string, string]> = {
  erkek: ['jersey', 'cubuklu', '#dfe5f5'],
  kadin: ['hoodie', 'sari', '#e9e4f3'],
  cocuk: ['tshirt', 'sari', '#f6f0cf'],
  'ev-yasam': ['mug', 'lacivert', '#e3ecf3'],
  aksesuar: ['scarf', 'cubuklu', '#e7e9ef'],
}
for (const [slug, art] of Object.entries(catArt)) {
  write(join(imgDir, 'categories', `${slug}.svg`), categoryBannerSvg(art[0], pal(art[1]), art[2]))
}

write(join(root, 'public', 'favicon.svg'), faviconSvg())

console.info(`✔ ${products.length} ürün, ${categories.length} kategori, ${BRANDS.length} marka, ${CAMPAIGNS.length} kampanya üretildi.`)
console.info(`✔ ${imageJobs.length} ürün görseli yazıldı -> public/images/products`)
