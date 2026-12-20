import { Router } from 'express'
import type { Gender, Product, ProductListResult, ProductQuery, ProductSummary, ProductTag, SportBranch } from '../../../types'
import { buildFacets, filterProducts, paginate, relatedProducts, SORT_KEYS, sortProducts, toSummary } from '../lib/catalog'
import { getDb } from '../lib/data'
import { notFound, send } from '../lib/http'
import { ParamReader } from '../lib/params'

const GENDERS: readonly Gender[] = ['erkek', 'kadin', 'cocuk', 'unisex']
const TAGS: readonly ProductTag[] = ['new', 'bestseller', 'favorite', 'outlet', 'gift', 'online-exclusive']
const BRANCHES: readonly SportBranch[] = ['futbol', 'basketbol', 'voleybol']

/** req.query -> doğrulanmış ProductQuery (hatalıysa 400 VALIDATION_ERROR) */
export function readProductQuery(query: Record<string, unknown>): ProductQuery {
  const r = new ParamReader(query)
  const parsed: ProductQuery = {
    category: r.string('category'),
    brand: r.list('brand'),
    gender: r.listOf('gender', GENDERS),
    size: r.list('size'),
    color: r.list('color'),
    minPrice: r.number('minPrice', { min: 0 }),
    maxPrice: r.number('maxPrice', { min: 0 }),
    onSale: r.bool('onSale'),
    campaign: r.string('campaign'),
    tag: r.oneOf('tag', TAGS),
    customizable: r.bool('customizable'),
    branch: r.oneOf('branch', BRANCHES),
    q: r.string('q', 80),
    ids: r.list('ids'),
    sort: r.oneOf('sort', SORT_KEYS),
    page: r.int('page', { min: 1 }),
    limit: r.int('limit', { min: 1, max: 60 }),
  }
  if (parsed.minPrice !== undefined && parsed.maxPrice !== undefined && parsed.minPrice > parsed.maxPrice) {
    r.addError('minPrice', 'maxPrice değerinden büyük olamaz')
  }
  r.assertValid()
  return parsed
}

/** Ortak liste çalıştırıcı — /products ve /search tarafından kullanılır */
export function runProductQuery(q: ProductQuery): ProductListResult {
  const db = getDb()
  const category = q.category
    ? db.categories.find(c => c.slug === q.category || c.path === q.category)
    : undefined
  if (q.category && !category) throw notFound(`Kategori bulunamadı: ${q.category}`)
  if (q.campaign && !db.campaigns.some(c => c.slug === q.campaign)) throw notFound(`Kampanya bulunamadı: ${q.campaign}`)

  const { context, filtered } = filterProducts(db.products, q, { categories: db.categories, category })
  const sorted = sortProducts(filtered, q.sort ?? 'recommended', q.q, db.categories)
  const page = paginate(sorted, q.page ?? 1, q.limit ?? 24)
  return {
    items: page.items.map(toSummary),
    pagination: page.pagination,
    facets: buildFacets(context, q, db.categories, db.brands, category),
  }
}

export function findProduct(slugOrId: string): Product {
  const product = getDb().products.find(p => p.slug === slugOrId || p.id === slugOrId)
  if (!product) throw notFound('Ürün bulunamadı.')
  return product
}

export const productsRouter = Router()

/** GET /api/products — filtre, sıralama ve sayfalama destekli ürün listesi */
productsRouter.get('/', (req, res) => {
  send<ProductListResult>(res, runProductQuery(readProductQuery(req.query)))
})

/** GET /api/products/:slug — ürün detayı (slug veya id) */
productsRouter.get('/:slug', (req, res) => {
  send<Product>(res, findProduct(req.params.slug))
})

/** GET /api/products/:slug/related — benzer ürünler */
productsRouter.get('/:slug/related', (req, res) => {
  const r = new ParamReader(req.query)
  const limit = r.int('limit', { min: 1, max: 24 }) ?? 8
  r.assertValid()
  const product = findProduct(req.params.slug)
  send<ProductSummary[]>(res, relatedProducts(product, getDb().products, limit).map(toSummary))
})
