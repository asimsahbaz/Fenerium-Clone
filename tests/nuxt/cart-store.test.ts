/**
 * Pinia sepet ve favori store'ları — Nuxt test ortamında (auto-import'lar, Pinia ve happy-dom hazır).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import type { Coupon } from '~/types'
import { type AddToCartInput, useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

const { apiGet } = vi.hoisted(() => ({ apiGet: vi.fn() }))
mockNuxtImport('useApi', () => () => ({ get: apiGet }))

function product(overrides: Partial<AddToCartInput['product']> = {}): AddToCartInput['product'] {
  return {
    id: 'p1',
    slug: 'ornek-forma-p1',
    name: 'Örnek Forma',
    image: '/images/products/ornek-forma-p1-1.svg',
    brandName: 'Arena Pro',
    price: 1000,
    oldPrice: null,
    cartDiscountRate: 0,
    campaignSlugs: [],
    color: { code: 'lacivert', name: 'Lacivert', hex: '#1d3075' },
    sizes: [{ size: 'M', stock: 3 }, { size: 'L', stock: 0 }],
    ...overrides,
  }
}

describe('cart store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    apiGet.mockReset()
  })

  it('birden fazla bedeni olan üründe beden seçimi zorunludur', () => {
    const cart = useCartStore()
    expect(cart.addItem({ product: product(), size: null })).toEqual({ ok: false, reason: 'size-required' })
  })

  it('stokta olmayan beden eklenemez', () => {
    const cart = useCartStore()
    expect(cart.addItem({ product: product(), size: 'L' })).toEqual({ ok: false, reason: 'out-of-stock' })
  })

  it('aynı ürün + beden tek satırda birleşir, stok sınırı aşılamaz', () => {
    const cart = useCartStore()
    cart.addItem({ product: product(), size: 'M' })
    cart.addItem({ product: product(), size: 'M', quantity: 2 })
    expect(cart.items).toHaveLength(1)
    expect(cart.count).toBe(3)
    expect(cart.addItem({ product: product(), size: 'M' })).toEqual({ ok: false, reason: 'max-quantity' })
  })

  it('kişiselleştirilmiş ürün ayrı satır olur ve ücreti toplama eklenir', () => {
    const cart = useCartStore()
    cart.addItem({ product: product(), size: 'M' })
    cart.addItem({ product: product(), size: 'M', customization: { name: 'ŞAHBAZ', number: '7', fee: 250 } })
    expect(cart.items).toHaveLength(2)
    expect(cart.totals.customizationTotal).toBe(250)
  })

  it('adet güncellemesi 1 ile satır sınırı arasında tutulur', () => {
    const cart = useCartStore()
    const result = cart.addItem({ product: product(), size: 'M' })
    if (!result.ok) throw new Error('eklenemedi')
    cart.updateQuantity(result.item.id, 99)
    expect(cart.items[0]?.quantity).toBe(3)
    cart.updateQuantity(result.item.id, 0)
    expect(cart.items[0]?.quantity).toBe(1)
  })

  it('kaldırılan satır "Geri Al" ile aynı konuma döner', () => {
    const cart = useCartStore()
    cart.addItem({ product: product({ id: 'a', sizes: [{ size: 'Standart', stock: 5 }] }), size: null })
    cart.addItem({ product: product({ id: 'b', sizes: [{ size: 'Standart', stock: 5 }] }), size: null })
    const firstId = cart.items[0]?.id ?? ''
    const removed = cart.removeItem(firstId)
    expect(cart.items.map(i => i.productId)).toEqual(['b'])
    if (removed) cart.restoreItem(removed.item, removed.index)
    expect(cart.items.map(i => i.productId)).toEqual(['a', 'b'])
  })

  it('kupon: alt limit ve geçersiz kod durumları', async () => {
    const cart = useCartStore()
    cart.addItem({ product: product(), size: 'M' })
    const coupon: Coupon = { code: 'HOSGELDIN150', type: 'fixed', value: 150, minTotal: 1500, description: '' }

    apiGet.mockResolvedValueOnce(coupon)
    expect(await cart.applyCoupon('hosgeldin150')).toEqual({ status: 'min-total', minTotal: 1500 })
    expect(cart.coupon).toBeNull()

    cart.updateQuantity(cart.items[0]?.id ?? '', 2)
    apiGet.mockResolvedValueOnce(coupon)
    expect(await cart.applyCoupon('HOSGELDIN150')).toEqual({ status: 'applied' })
    expect(cart.totals.couponDiscount).toBe(150)

    apiGet.mockRejectedValueOnce(new Error('404'))
    expect((await cart.applyCoupon('YOK')).status).toBe('invalid')
  })

  it('uzak sepetle birleştirmede adetler çift sayılmaz', () => {
    const cart = useCartStore()
    const result = cart.addItem({ product: product(), size: 'M', quantity: 2 })
    if (!result.ok) throw new Error('eklenemedi')
    cart.merge([{ ...result.item, quantity: 1 }])
    expect(cart.items[0]?.quantity).toBe(2)
  })
})

describe('favorites store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('ekler, çıkarır ve sayar', () => {
    const favorites = useFavoritesStore()
    expect(favorites.toggle('p1')).toBe(true)
    expect(favorites.has('p1')).toBe(true)
    expect(favorites.count).toBe(1)
    expect(favorites.toggle('p1')).toBe(false)
    expect(favorites.count).toBe(0)
  })
})
