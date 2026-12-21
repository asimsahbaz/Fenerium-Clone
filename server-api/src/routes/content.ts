import { Router } from 'express'
import type {
  Banner,
  BannerPlacement,
  Collection,
  Coupon,
  FaqItem,
  HomePayload,
  Player,
  ProductListResult,
  SearchSuggestions,
  ShipmentEvent,
  ShipmentTracking,
  ShippingOption,
  StoreLocation,
} from '../../../types'
import { normalize, searchScore, sortProducts, toSummary } from '../lib/catalog'
import { currentLang, getDb } from '../lib/data'
import { notFound, send } from '../lib/http'
import { ParamReader } from '../lib/params'
import { readProductQuery, runProductQuery } from './products'

const PLACEMENTS: readonly BannerPlacement[] = ['home-hero', 'home-mid', 'category-top']

export const contentRouter = Router()

/** GET /api/health — API ayakta mı? (geliştirme betikleri bunu bekler) */
contentRouter.get('/health', (_req, res) => {
  send(res, { status: 'ok', products: getDb().products.length, time: new Date().toISOString() })
})

/** GET /api/home — ana sayfanın tüm bölümleri tek istekte */
contentRouter.get('/home', (_req, res) => {
  const db = getDb()
  const banners = [...db.banners].sort((a, b) => a.order - b.order)
  const live = db.products.filter(p => !p.tags.includes('outlet'))
  const pickGroups = (list: typeof live, n: number) => {
    const seen = new Set<string>()
    return list.filter((p) => {
      if (seen.has(p.groupId)) return false
      seen.add(p.groupId)
      return true
    }).slice(0, n)
  }
  const payload: HomePayload = {
    heroBanners: banners.filter(b => b.placement === 'home-hero'),
    midBanner: banners.find(b => b.placement === 'home-mid') ?? null,
    bestsellers: pickGroups(sortProducts(live, 'bestseller'), 12).map(toSummary),
    mostFavorited: pickGroups([...live].sort((a, b) => b.favoriteCount - a.favoriteCount), 12).map(toSummary),
    newArrivals: pickGroups(sortProducts(live, 'newest'), 12).map(toSummary),
    collections: db.collections,
    players: db.players,
    brands: db.brands,
  }
  send<HomePayload>(res, payload)
})

/** GET /api/banners?placement=home-hero */
contentRouter.get('/banners', (req, res) => {
  const r = new ParamReader(req.query)
  const placement = r.oneOf('placement', PLACEMENTS)
  r.assertValid()
  const list = getDb().banners.filter(b => !placement || b.placement === placement).sort((a, b) => a.order - b.order)
  send<Banner[]>(res, list)
})

/** GET /api/search?q=forma&sort=price-asc&page=2 — arama sonuçları (products ile aynı filtreler) */
contentRouter.get('/search', (req, res) => {
  const query = readProductQuery(req.query)
  if (!query.q) {
    const r = new ParamReader({})
    r.addError('q', 'Arama terimi zorunlu')
    r.assertValid()
  }
  send<ProductListResult>(res, runProductQuery(query))
})

/** GET /api/search/suggestions?q=atk&gender=erkek — anlık arama önerileri */
contentRouter.get('/search/suggestions', (req, res) => {
  const r = new ParamReader(req.query)
  const q = r.string('q', 80) ?? ''
  const gender = r.oneOf('gender', ['erkek', 'kadin', 'cocuk'] as const)
  const limit = r.int('limit', { min: 1, max: 12 }) ?? 6
  r.assertValid()
  const db = getDb()
  const pool = db.products.filter(p => !gender || p.gender === gender || p.gender === 'unisex')
  const norm = normalize(q)
  const products = norm.length < 2
    ? sortProducts(pool, 'bestseller').slice(0, limit)
    : pool
        .map(p => ({ p, score: searchScore(p, q, db.categories) }))
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score || b.p.salesCount - a.p.salesCount)
        .slice(0, limit)
        .map(x => x.p)
  const payload: SearchSuggestions = {
    query: q,
    products: products.map(toSummary),
    categories: norm.length < 2
      ? []
      : db.categories.filter(c => normalize(c.name).includes(norm) && c.level > 0).slice(0, 5).map(c => ({ slug: c.slug, name: c.name, path: c.path })),
    brands: norm.length < 2 ? [] : db.brands.filter(b => normalize(b.name).includes(norm)).map(b => ({ slug: b.slug, name: b.name })),
    popularTerms: db.searchTerms,
  }
  send<SearchSuggestions>(res, payload)
})

/** GET /api/collections */
contentRouter.get('/collections', (_req, res) => {
  send<Collection[]>(res, getDb().collections)
})

/** GET /api/players?branch=futbol */
contentRouter.get('/players', (req, res) => {
  const r = new ParamReader(req.query)
  const branch = r.oneOf('branch', ['futbol', 'basketbol', 'voleybol'] as const)
  r.assertValid()
  send<Player[]>(res, getDb().players.filter(p => !branch || p.branch === branch))
})

/** GET /api/stores?city=İstanbul&q=kadıköy — mağaza listesi (filtreli) */
contentRouter.get('/stores', (req, res) => {
  const r = new ParamReader(req.query)
  const city = r.string('city', 40)
  const q = r.string('q', 60)
  r.assertValid()
  const list = getDb().stores.filter((s) => {
    if (city && normalize(s.city) !== normalize(city)) return false
    if (q && !normalize(`${s.name} ${s.district} ${s.address}`).includes(normalize(q))) return false
    return true
  })
  send<StoreLocation[]>(res, list)
})

/** GET /api/faq?category=Kargo */
contentRouter.get('/faq', (req, res) => {
  const r = new ParamReader(req.query)
  const category = r.string('category', 40)
  r.assertValid()
  send<FaqItem[]>(res, getDb().faq.filter(f => !category || f.category === category))
})

/** GET /api/shipping-options */
contentRouter.get('/shipping-options', (_req, res) => {
  send<ShippingOption[]>(res, getDb().shippingOptions)
})

/** GET /api/coupons/:code — kupon doğrulama (büyük/küçük harf duyarsız) */
contentRouter.get('/coupons/:code', (req, res) => {
  const code = req.params.code.toUpperCase()
  const coupon = getDb().coupons.find(c => c.code === code)
  if (!coupon) throw notFound('Kupon kodu geçersiz veya süresi dolmuş.')
  send<Coupon>(res, coupon)
})

/**
 * GET /api/shipments/:trackingNo — SİMÜLE kargo takibi.
 * Takip numarası "TS" + 10 rakam olmalıdır. Durum, numaradan deterministik üretilir.
 */
contentRouter.get('/shipments/:trackingNo', (req, res) => {
  const trackingNo = req.params.trackingNo.toUpperCase()
  if (!/^TS\d{10}$/.test(trackingNo)) {
    const r = new ParamReader({})
    r.addError('trackingNo', 'Takip numarası TS ile başlayan 12 karakter olmalı (ör. TS2612200001)')
    r.assertValid()
  }
  const digits = trackingNo.slice(2).split('').map(Number)
  const stage = (digits.reduce((sum, d) => sum + d, 0) % 4) + 1
  const steps = currentLang() === 'en'
    ? [
        { title: 'Order received', description: 'Your order has been confirmed.', location: 'Online Store' },
        { title: 'Preparing', description: 'Your items are being packed at the warehouse.', location: 'Istanbul Warehouse' },
        { title: 'Shipped', description: 'Your parcel has been handed to the carrier.', location: 'Istanbul Hub' },
        { title: 'Out for delivery', description: 'Your parcel is at the delivery branch.', location: 'Delivery Branch' },
        { title: 'Delivered', description: 'Your parcel has been delivered.', location: 'Delivery Address' },
      ]
    : [
        { title: 'Sipariş alındı', description: 'Siparişiniz onaylandı.', location: 'Online Mağaza' },
        { title: 'Hazırlanıyor', description: 'Ürünleriniz depoda paketleniyor.', location: 'İstanbul Depo' },
        { title: 'Kargoya verildi', description: 'Paketiniz kargo firmasına teslim edildi.', location: 'İstanbul Aktarma' },
        { title: 'Dağıtımda', description: 'Paketiniz dağıtım şubesinde.', location: 'Teslimat Şubesi' },
        { title: 'Teslim edildi', description: 'Paketiniz alıcıya teslim edildi.', location: 'Teslimat Adresi' },
      ]
  const base = Date.now() - stage * 86400000
  const events: ShipmentEvent[] = steps.map((s, i) => ({
    ...s,
    date: i <= stage ? new Date(base + i * 86400000).toISOString() : null,
    status: i < stage ? 'done' : i === stage ? 'current' : 'upcoming',
  }))
  send<ShipmentTracking>(res, {
    trackingNo,
    carrier: currentLang() === 'en' ? 'Sample Carrier (simulation)' : 'Örnek Kargo (simülasyon)',
    estimatedDelivery: new Date(base + 4 * 86400000).toISOString(),
    events,
  })
})
