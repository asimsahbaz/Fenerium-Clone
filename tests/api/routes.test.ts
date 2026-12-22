/**
 * Express API uç noktalarının entegrasyon testleri (supertest — gerçek port açmadan).
 */
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../../server-api/src/app'

const app = createApp({ corsOrigins: ['http://localhost:3000'] })

describe('GET /api/products', () => {
  it('sayfalı ve facet\'li liste döner', async () => {
    const res = await request(app).get('/api/products').query({ category: 'erkek', sort: 'price-asc', page: 1, limit: 12 })
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.items).toHaveLength(12)
    expect(res.body.data.pagination).toMatchObject({ page: 1, limit: 12 })
    expect(res.body.data.facets.sizes.length).toBeGreaterThan(0)
    const prices: number[] = res.body.data.items.map((p: { price: number }) => p.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  it('hatalı parametrede 400 VALIDATION_ERROR ve alan detayları döner', async () => {
    const res = await request(app).get('/api/products').query({ page: 'abc', sort: 'yanlis' })
    expect(res.status).toBe(400)
    expect(res.body).toMatchObject({ success: false, error: { code: 'VALIDATION_ERROR' } })
    expect(Object.keys(res.body.error.details)).toEqual(expect.arrayContaining(['page', 'sort']))
  })

  it('minPrice > maxPrice reddedilir', async () => {
    const res = await request(app).get('/api/products').query({ minPrice: 900, maxPrice: 100 })
    expect(res.status).toBe(400)
  })

  it('olmayan kategori 404 NOT_FOUND döner', async () => {
    const res = await request(app).get('/api/products').query({ category: 'olmayan' })
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })
})

describe('ürün detayı', () => {
  it('slug ile ürün ve benzer ürünler bulunur', async () => {
    const list = await request(app).get('/api/products').query({ limit: 1 })
    const slug: string = list.body.data.items[0].slug
    const detail = await request(app).get(`/api/products/${slug}`)
    expect(detail.status).toBe(200)
    expect(detail.body.data.slug).toBe(slug)
    expect(detail.body.data.images.length).toBeGreaterThan(0)
    const related = await request(app).get(`/api/products/${slug}/related`)
    expect(related.status).toBe(200)
    expect(related.body.data.some((p: { slug: string }) => p.slug === slug)).toBe(false)
  })

  it('olmayan ürün 404 döner', async () => {
    const res = await request(app).get('/api/products/olmayan-urun')
    expect(res.status).toBe(404)
  })
})

describe('diğer uç noktalar', () => {
  it('arama sorgusu zorunludur', async () => {
    expect((await request(app).get('/api/search')).status).toBe(400)
    const res = await request(app).get('/api/search').query({ q: 'forma' })
    expect(res.status).toBe(200)
    expect(res.body.data.items.length).toBeGreaterThan(0)
  })

  it('kupon kodu büyük/küçük harf duyarsızdır, geçersiz kod 404 döner', async () => {
    const ok = await request(app).get('/api/coupons/fener10')
    expect(ok.status).toBe(200)
    expect(ok.body.data).toMatchObject({ code: 'FENER10', type: 'percent' })
    expect((await request(app).get('/api/coupons/YOKBOYLE')).status).toBe(404)
  })

  it('kategori ağacı ve yol çözümleme çalışır', async () => {
    const tree = await request(app).get('/api/categories').query({ tree: 'true' })
    expect(tree.status).toBe(200)
    const resolved = await request(app).get('/api/categories/resolve').query({ path: 'erkek/futbol/forma' })
    expect(resolved.status).toBe(200)
    expect(resolved.body.data.breadcrumbs.length).toBeGreaterThanOrEqual(3)
  })

  it('kargo takibi formatı doğrular', async () => {
    expect((await request(app).get('/api/shipments/ABC')).status).toBe(400)
    const res = await request(app).get('/api/shipments/FS2612200001')
    expect(res.status).toBe(200)
    expect(res.body.data.events).toHaveLength(5)
  })

  it('tanımsız uç nokta tutarlı 404 gövdesi döner', async () => {
    const res = await request(app).get('/api/yok')
    expect(res.status).toBe(404)
    expect(res.body).toMatchObject({ success: false, error: { code: 'NOT_FOUND' } })
  })

  it('izinli origin için CORS başlığı eklenir', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://localhost:3000')
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000')
  })
})

describe('içerik dili (?lang=en)', () => {
  it('ürün, kategori ve rozet metinlerini İngilizce döndürür; varsayılan Türkçedir', async () => {
    const tr = await request(app).get('/api/products').query({ limit: 60 })
    const en = await request(app).get('/api/products').query({ limit: 60, lang: 'en' })
    expect(en.status).toBe(200)
    const trItems = tr.body.data.items as { id: string, name: string }[]
    const enItems = en.body.data.items as { id: string, name: string }[]
    expect(enItems.map(p => p.id)).toEqual(trItems.map(p => p.id))
    expect(enItems.some((p, i) => p.name !== trItems[i]!.name)).toBe(true)
    expect(JSON.stringify(en.body)).not.toMatch(/"i18n"/)
    // Marka adları özel isimdir; geri kalan metinlerde Türkçe karakter kalmamalı
    const texts = (en.body.data.items as { name: string, color: { name: string }, badges: { label: string }[] }[])
      .flatMap(p => [p.name, p.color.name, ...p.badges.map(b => b.label)])
    expect(texts.filter(x => /[çğışöüÇĞİŞÖÜ]/.test(x))).toEqual([])
  })

  it('kategori kırıntısı ve bedenler İngilizcedir', async () => {
    const res = await request(app).get('/api/categories/resolve').query({ path: 'ev-yasam', lang: 'en' })
    expect(res.status).toBe(200)
    expect(res.body.data.breadcrumbs[0].label).toBe('Home')
  })

  it('geçersiz dil Türkçeye düşer', async () => {
    const res = await request(app).get('/api/categories/resolve').query({ path: 'ev-yasam', lang: 'xx' })
    expect(res.body.data.breadcrumbs[0].label).toBe('Anasayfa')
  })
})

describe('CORS — yerel geliştirme portları', () => {
  const origin = 'http://localhost:3002'
  it('allowLocalhost açıkken localhost\'un başka portu kabul edilir, dış site edilmez', async () => {
    const dev = createApp({ corsOrigins: ['http://localhost:3000'], allowLocalhost: true })
    const ok = await request(dev).get('/api/health').set('Origin', origin)
    expect(ok.headers['access-control-allow-origin']).toBe(origin)
    const other = await request(dev).get('/api/health').set('Origin', 'http://localhost.kotu.site:3002')
    expect(other.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('kapalıyken yalnızca listedeki origin kabul edilir', async () => {
    const res = await request(app).get('/api/health').set('Origin', origin)
    expect(res.headers['access-control-allow-origin']).toBeUndefined()
  })
})
