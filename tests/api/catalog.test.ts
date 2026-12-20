import { describe, expect, it } from 'vitest'
import { buildFacets, filterProducts, normalize, paginate, sortProducts } from '../../server-api/src/lib/catalog'
import { getDb } from '../../server-api/src/lib/data'

const db = getDb()
const erkek = db.categories.find(c => c.slug === 'erkek')

describe('normalize', () => {
  it('Türkçe karakterleri ve büyük harfleri sadeleştirir', () => {
    expect(normalize('ÇUBUKLU Şort')).toBe(normalize('cubuklu sort'))
  })
})

describe('filterProducts', () => {
  it('kategori filtresi alt kategorileri de kapsar', () => {
    const { filtered } = filterProducts(db.products, {}, { categories: db.categories, category: erkek })
    expect(filtered.length).toBeGreaterThan(0)
    expect(filtered.every(p => p.categoryPath.startsWith('erkek'))).toBe(true)
  })

  it('beden filtresi yalnızca stokta olan bedenleri sayar', () => {
    const { filtered } = filterProducts(db.products, { size: ['M'] }, { categories: db.categories })
    expect(filtered.every(p => p.sizes.some(s => s.size === 'M' && s.stock > 0))).toBe(true)
  })

  it('fiyat aralığı uygulanır', () => {
    const { filtered } = filterProducts(db.products, { minPrice: 500, maxPrice: 1500 }, { categories: db.categories })
    expect(filtered.every(p => p.price >= 500 && p.price <= 1500)).toBe(true)
  })

  it('arama sorgusu Türkçe karakterden bağımsız eşleşir', () => {
    const a = filterProducts(db.products, { q: 'çubuklu' }, { categories: db.categories }).filtered
    const b = filterProducts(db.products, { q: 'CUBUKLU' }, { categories: db.categories }).filtered
    expect(a.length).toBeGreaterThan(0)
    expect(b.map(p => p.id)).toEqual(a.map(p => p.id))
  })
})

describe('buildFacets (disjunctive faceting)', () => {
  it('seçili marka, marka seçeneklerini daraltmaz; diğer facet\'leri daraltır', () => {
    const brand = db.brands[0]?.slug ?? ''
    const q = { brand: [brand] }
    const { context } = filterProducts(db.products, q, { categories: db.categories })
    const facets = buildFacets(context, q, db.categories, db.brands)
    expect(facets.brands.length).toBeGreaterThan(1)
    const sizeTotal = facets.sizes.reduce((s, f) => s + f.count, 0)
    const brandProducts = db.products.filter(p => p.brandSlug === brand)
    const maxPossible = brandProducts.reduce((s, p) => s + p.sizes.filter(x => x.stock > 0).length, 0)
    expect(sizeTotal).toBe(maxPossible)
  })
})

describe('sortProducts ve paginate', () => {
  it('fiyata göre artan/azalan sıralar', () => {
    const asc = sortProducts(db.products, 'price-asc').map(p => p.price)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))
    const desc = sortProducts(db.products, 'price-desc').map(p => p.price)
    expect(desc).toEqual([...desc].sort((a, b) => b - a))
  })

  it('sayfalama meta verisini doğru hesaplar ve sayfayı sınırlar', () => {
    const items = Array.from({ length: 50 }, (_, i) => i)
    expect(paginate(items, 2, 24)).toMatchObject({ items: items.slice(24, 48), pagination: { page: 2, total: 50, totalPages: 3 } })
    expect(paginate(items, 99, 24).pagination.page).toBe(3)
    expect(paginate([], 1, 24).pagination).toEqual({ page: 1, limit: 24, total: 0, totalPages: 1 })
  })
})
