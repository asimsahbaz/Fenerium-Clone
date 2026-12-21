import { Router } from 'express'
import type { Brand, BreadcrumbItem, Campaign, Category, CategoryNode, ResolvedCategory } from '../../../types'
import { isInCategory } from '../lib/catalog'
import { currentLang, getDb } from '../lib/data'
import { notFound, send } from '../lib/http'
import { ParamReader } from '../lib/params'

function withCount(category: Category): Category {
  const count = getDb().products.filter(p => isInCategory(p, category)).length
  return { ...category, productCount: count }
}

function buildTree(categories: Category[], parent: string | null = null): CategoryNode[] {
  return categories
    .filter(c => c.parentSlug === parent)
    .sort((a, b) => a.order - b.order)
    .map(c => ({ ...withCount(c), children: buildTree(categories, c.slug) }))
}

export const categoriesRouter = Router()

/** GET /api/categories?tree=true — düz liste veya ağaç */
categoriesRouter.get('/', (req, res) => {
  const r = new ParamReader(req.query)
  const tree = r.bool('tree') ?? false
  r.assertValid()
  const { categories } = getDb()
  if (tree) send<CategoryNode[]>(res, buildTree(categories))
  else send<Category[]>(res, categories.map(withCount))
})

/** GET /api/categories/resolve?path=erkek/futbol/forma — URL yolunu kategoriye çözer (breadcrumb dahil) */
categoriesRouter.get('/resolve', (req, res) => {
  const r = new ParamReader(req.query)
  const path = r.string('path', 200)
  if (!path) r.addError('path', 'Zorunlu')
  r.assertValid()
  const { categories } = getDb()
  const category = categories.find(c => c.path === path)
  if (!category) throw notFound('Kategori bulunamadı.')

  const chain: Category[] = []
  let cursor: Category | undefined = category
  while (cursor) {
    chain.unshift(cursor)
    const parentSlug: string | null = cursor.parentSlug
    cursor = parentSlug ? categories.find(c => c.slug === parentSlug) : undefined
  }
  const breadcrumbs: BreadcrumbItem[] = [
    { label: currentLang() === 'en' ? 'Home' : 'Anasayfa', to: '/' },
    ...chain.map((c, i) => ({ label: c.name, to: i === chain.length - 1 ? null : `/kategori/${c.path}` })),
  ]
  send<ResolvedCategory>(res, {
    category: withCount(category),
    breadcrumbs,
    children: categories.filter(c => c.parentSlug === category.slug).map(withCount),
    siblings: categories.filter(c => c.parentSlug === category.parentSlug && c.slug !== category.slug).map(withCount),
  })
})

/** GET /api/categories/:slug */
categoriesRouter.get('/:slug', (req, res) => {
  const category = getDb().categories.find(c => c.slug === req.params.slug)
  if (!category) throw notFound('Kategori bulunamadı.')
  send<Category>(res, withCount(category))
})

export const brandsRouter = Router()

/** GET /api/brands */
brandsRouter.get('/', (_req, res) => {
  const { brands, products } = getDb()
  send<Brand[]>(res, brands.map(b => ({ ...b, productCount: products.filter(p => p.brandSlug === b.slug).length })))
})

/** GET /api/brands/:slug */
brandsRouter.get('/:slug', (req, res) => {
  const { brands, products } = getDb()
  const brand = brands.find(b => b.slug === req.params.slug)
  if (!brand) throw notFound('Marka bulunamadı.')
  send<Brand>(res, { ...brand, productCount: products.filter(p => p.brandSlug === brand.slug).length })
})

export const campaignsRouter = Router()

function campaignWithCount(c: Campaign): Campaign {
  return { ...c, productCount: getDb().products.filter(p => p.campaignSlugs.includes(c.slug)).length }
}

/** GET /api/campaigns?active=true */
campaignsRouter.get('/', (req, res) => {
  const r = new ParamReader(req.query)
  const active = r.bool('active')
  r.assertValid()
  const now = new Date().toISOString()
  const list = getDb().campaigns.filter(c => (active ? c.startsAt <= now && c.endsAt >= now : true))
  send<Campaign[]>(res, list.map(campaignWithCount))
})

/** GET /api/campaigns/:slug */
campaignsRouter.get('/:slug', (req, res) => {
  const campaign = getDb().campaigns.find(c => c.slug === req.params.slug)
  if (!campaign) throw notFound('Kampanya bulunamadı.')
  send<Campaign>(res, campaignWithCount(campaign))
})
