/**
 * Katalog verisinin şekil ve bütünlük kontrolleri (scripts/generate-data.ts çıktısı).
 * Proje gereksinimi: en az 100 ürün, 10 kategori, 8 marka.
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getDb } from '../../server-api/src/lib/data'

const db = getDb()
const publicDir = join(process.cwd(), 'public')

describe('katalog verisi', () => {
  it('gereksinimdeki asgari sayıları karşılar', () => {
    expect(db.products.length).toBeGreaterThanOrEqual(100)
    expect(db.categories.length).toBeGreaterThanOrEqual(10)
    expect(db.brands.length).toBeGreaterThanOrEqual(8)
  })

  it('ürün kimlikleri ve slug\'ları benzersizdir', () => {
    expect(new Set(db.products.map(p => p.id)).size).toBe(db.products.length)
    expect(new Set(db.products.map(p => p.slug)).size).toBe(db.products.length)
  })

  it('her ürün var olan bir marka ve kategoriye bağlıdır', () => {
    const brands = new Set(db.brands.map(b => b.slug))
    const categories = new Set(db.categories.map(c => c.slug))
    for (const p of db.products) {
      expect(brands.has(p.brandSlug), `${p.id} markası`).toBe(true)
      expect(categories.has(p.categorySlug), `${p.id} kategorisi`).toBe(true)
    }
  })

  it('fiyatlar pozitif, eski fiyat varsa güncel fiyattan büyüktür', () => {
    for (const p of db.products) {
      expect(p.price).toBeGreaterThan(0)
      if (p.oldPrice !== null) expect(p.oldPrice).toBeGreaterThan(p.price)
    }
  })

  it('ürün görselleri public/ altında mevcuttur', () => {
    for (const p of db.products) {
      for (const img of p.images) expect(existsSync(join(publicDir, img.src)), img.src).toBe(true)
    }
  })

  it('kategori ağacında her alt kategorinin üst kategorisi vardır', () => {
    const slugs = new Set(db.categories.map(c => c.slug))
    for (const c of db.categories) {
      if (c.parentSlug) expect(slugs.has(c.parentSlug), c.slug).toBe(true)
    }
  })

  it('kampanyalardaki ürün bağlantıları geçerlidir', () => {
    const campaigns = new Set(db.campaigns.map(c => c.slug))
    for (const p of db.products) {
      for (const slug of p.campaignSlugs) expect(campaigns.has(slug), `${p.id} → ${slug}`).toBe(true)
    }
  })
})
