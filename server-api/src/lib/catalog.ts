/**
 * Katalog sorgu mantığı — saf fonksiyonlar (birim testi: catalog.test.ts).
 * Filtreleme -> sıralama -> sayfalama -> facet hesaplama.
 */
import type {
  Brand,
  Category,
  FacetOption,
  PaginatedResult,
  Product,
  ProductFacets,
  ProductQuery,
  ProductSortKey,
  ProductSummary,
} from '../../../types'
import { sizeLabel } from '../../../utils/sizes'
import { currentLang } from './data'

export const SORT_KEYS: readonly ProductSortKey[] = ['recommended', 'newest', 'price-asc', 'price-desc', 'bestseller', 'rating', 'discount']

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '5-6 Yaş', '7-8 Yaş', '9-10 Yaş', '11-12 Yaş', '13-14 Yaş', '6-9 Ay', '9-12 Ay', '12-18 Ay', '18-24 Ay', '36-37', '38-39', '40-41', '42-43', '44-45', 'Standart']

const GENDER_LABELS: Record<'tr' | 'en', Record<string, string>> = {
  tr: { erkek: 'Erkek', kadin: 'Kadın', cocuk: 'Çocuk', unisex: 'Unisex' },
  en: { erkek: 'Men', kadin: 'Women', cocuk: 'Kids', unisex: 'Unisex' },
}

/** Türkçe duyarlı küçük harf + aksan temizleme: "Çubuklu Atkı" -> "cubuklu atki" */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/[^a-z0-9/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function toSummary(p: Product): ProductSummary {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brandSlug: p.brandSlug,
    brandName: p.brandName,
    price: p.price,
    oldPrice: p.oldPrice,
    discountRate: p.discountRate,
    cartDiscountRate: p.cartDiscountRate,
    image: p.image,
    hoverImage: p.hoverImage,
    badges: p.badges,
    rating: p.rating,
    reviewCount: p.reviewCount,
    color: p.color,
    isCustomizable: p.isCustomizable,
    inStock: p.inStock,
  }
}

export function isInCategory(product: Product, category: Category): boolean {
  return product.categoryPath === category.path || product.categoryPath.startsWith(`${category.path}/`)
}

const searchIndex = new WeakMap<Product, string>()

function searchableText(p: Product, categories: Category[]): string {
  const cached = searchIndex.get(p)
  if (cached) return cached
  const categoryNames = categories.filter(c => isInCategory(p, c)).map(c => c.name)
  const text = normalize([p.name, p.brandName, p.color.name, p.kind, ...categoryNames, ...p.tags].join(' '))
  searchIndex.set(p, text)
  return text
}

/** Arama puanı: tüm kelimeler eşleşmeli; ad içinde geçen kelime daha değerlidir */
export function searchScore(p: Product, query: string, categories: Category[]): number {
  const tokens = normalize(query).split(' ').filter(t => t.length > 0)
  if (tokens.length === 0) return 0
  const haystack = searchableText(p, categories)
  const name = normalize(p.name)
  let score = 0
  for (const token of tokens) {
    if (!haystack.includes(token)) return 0
    score += name.includes(token) ? 3 : 1
    if (name.startsWith(token)) score += 1
  }
  return score
}

export interface FilterContext {
  categories: Category[]
  category?: Category
}

type AttributeDimension = 'brand' | 'gender' | 'color' | 'size' | 'price'

/** Öznitelik filtreleri (marka, cinsiyet, renk, beden, fiyat). `except` verilen boyut atlanır (facet hesabı için). */
export function matchesAttributes(p: Product, q: ProductQuery, except: AttributeDimension | null = null): boolean {
  if (except !== 'brand' && q.brand && !q.brand.includes(p.brandSlug)) return false
  if (except !== 'gender' && q.gender && !q.gender.includes(p.gender)) return false
  if (except !== 'color' && q.color && !q.color.includes(p.color.code)) return false
  if (except !== 'size' && q.size && !p.sizes.some(s => s.stock > 0 && q.size?.includes(s.size))) return false
  if (except !== 'price' && q.minPrice !== undefined && p.price < q.minPrice) return false
  if (except !== 'price' && q.maxPrice !== undefined && p.price > q.maxPrice) return false
  return true
}

/**
 * Bağlam filtreleri (kategori, arama, kampanya, etiket...) ile öznitelik filtreleri (marka, beden, renk, fiyat)
 * ayrı uygulanır: facet'ler "kendi boyutu hariç tüm filtreler" ile hesaplanır (disjunctive faceting),
 * böylece seçilebilir seçenekler kaybolmaz ve sayılar doğru kalır.
 */
export function filterProducts(products: Product[], q: ProductQuery, ctx: FilterContext): { context: Product[], filtered: Product[] } {
  const context = products.filter((p) => {
    if (ctx.category && !isInCategory(p, ctx.category)) return false
    if (q.ids && !q.ids.includes(p.id)) return false
    if (q.campaign && !p.campaignSlugs.includes(q.campaign)) return false
    if (q.tag && !p.tags.includes(q.tag)) return false
    if (q.customizable !== undefined && p.isCustomizable !== q.customizable) return false
    if (q.branch && p.branch !== q.branch) return false
    if (q.onSale && !(p.oldPrice !== null || p.cartDiscountRate > 0)) return false
    if (q.q && searchScore(p, q.q, ctx.categories) === 0) return false
    return true
  })
  const filtered = context.filter(p => matchesAttributes(p, q))
  return { context, filtered }
}

function popularity(p: Product): number {
  return p.salesCount * 0.6 + p.favoriteCount * 0.4
}

export function sortProducts(items: Product[], sort: ProductSortKey = 'recommended', q?: string, categories: Category[] = []): Product[] {
  const list = [...items]
  const byStock = (a: Product, b: Product) => Number(b.inStock) - Number(a.inStock)
  switch (sort) {
    case 'newest':
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price)
    case 'bestseller':
      return list.sort((a, b) => b.salesCount - a.salesCount)
    case 'rating':
      return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'discount':
      return list.sort((a, b) => (b.discountRate + b.cartDiscountRate * 100) - (a.discountRate + a.cartDiscountRate * 100))
    case 'recommended':
    default:
      if (q) return list.sort((a, b) => byStock(a, b) || searchScore(b, q, categories) - searchScore(a, q, categories) || popularity(b) - popularity(a))
      return list.sort((a, b) => byStock(a, b) || popularity(b) - popularity(a))
  }
}

export function paginate<T>(items: T[], page = 1, limit = 24): PaginatedResult<T> {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * limit
  return {
    items: items.slice(start, start + limit),
    pagination: { page: safePage, limit, total, totalPages },
  }
}

function countBy<T>(items: T[], key: (item: T) => string | string[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const item of items) {
    const keys = key(item)
    for (const k of Array.isArray(keys) ? keys : [keys]) map.set(k, (map.get(k) ?? 0) + 1)
  }
  return map
}

export function buildFacets(context: Product[], q: ProductQuery, categories: Category[], brands: Brand[], current?: Category): ProductFacets {
  const without = (dim: AttributeDimension | null) => context.filter(p => matchesAttributes(p, q, dim))
  const forBrands = without('brand')
  const forGenders = without('gender')
  const forSizes = without('size')
  const forColors = without('color')
  const forPrice = without('price')
  const all = without(null)

  const brandCounts = countBy(forBrands, p => p.brandSlug)
  const genderCounts = countBy(forGenders, p => p.gender)
  const sizeCounts = countBy(forSizes, p => p.sizes.filter(s => s.stock > 0).map(s => s.size))
  const colorCounts = countBy(forColors, p => p.color.code)

  const childCategories = categories.filter(c => (current ? c.parentSlug === current.slug : c.parentSlug === null))
  const categoryFacets: FacetOption[] = childCategories
    .map(c => ({ value: c.path, label: c.name, count: all.filter(p => isInCategory(p, c)).length }))
    .filter(f => f.count > 0)

  const colorFacets: FacetOption[] = [...colorCounts.entries()].map(([code, count]) => {
    const sample = forColors.find(p => p.color.code === code)
    return { value: code, label: sample?.color.name ?? code, count, hex: sample?.color.hex }
  })

  const prices = forPrice.map(p => p.price)
  return {
    categories: categoryFacets,
    brands: brands
      .filter(b => brandCounts.has(b.slug))
      .map(b => ({ value: b.slug, label: b.name, count: brandCounts.get(b.slug) ?? 0 })),
    sizes: [...sizeCounts.entries()]
      .sort((a, b) => SIZE_ORDER.indexOf(a[0]) - SIZE_ORDER.indexOf(b[0]))
      .map(([size, count]) => ({ value: size, label: sizeLabel(size, currentLang()), count })),
    colors: colorFacets.sort((a, b) => b.count - a.count),
    genders: [...genderCounts.entries()].map(([g, count]) => ({ value: g, label: GENDER_LABELS[currentLang()][g] ?? g, count })),
    price: {
      min: prices.length ? Math.floor(Math.min(...prices)) : 0,
      max: prices.length ? Math.ceil(Math.max(...prices)) : 0,
    },
  }
}

/** İlgili ürünler: aynı kategori + aynı tür, farklı grup; yoksa aynı üst kategori */
export function relatedProducts(product: Product, all: Product[], limit = 8): Product[] {
  const others = all.filter(p => p.groupId !== product.groupId)
  const sameCategory = others.filter(p => p.categorySlug === product.categorySlug)
  const sameKind = others.filter(p => p.kind === product.kind && p.categorySlug !== product.categorySlug)
  const topLevel = product.categoryPath.split('/')[0] ?? ''
  const sameTop = others.filter(p => p.categoryPath.split('/')[0] === topLevel && !sameCategory.includes(p) && !sameKind.includes(p))
  const byPopularity = (list: Product[]) => [...list].sort((a, b) => popularity(b) - popularity(a))
  const seenGroups = new Set<string>()
  const result: Product[] = []
  for (const p of [...byPopularity(sameCategory), ...byPopularity(sameKind), ...byPopularity(sameTop)]) {
    if (seenGroups.has(p.groupId)) continue
    seenGroups.add(p.groupId)
    result.push(p)
    if (result.length >= limit) break
  }
  return result
}
